using Identity.Application.Auth.Interfaces;
using Identity.Application.Auth.Specifications;
using Identity.Application.Common.Abstractions;
using Identity.Application.Common.Security;
using Identity.Application.Users.Mappings;
using Identity.Application.Users.Specifications;
using Identity.Contracts.Auth.Requests;
using Identity.Contracts.Auth.Responses;
using Identity.Contracts.Users.Responses;
using Identity.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Persistence;

namespace Identity.Application.Auth.Services;

/// <inheritdoc />
internal class AuthService : IAuthService
{
    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);

    // Одно сообщение на все причины отказа: не подсказываем, существует ли такой email
    private const string InvalidCredentialsMessage = "Неверный email или пароль.";
    private const string InvalidSessionMessage = "Сессия недействительна. Войдите заново.";

    private readonly IRepository<DbUser> _userRepository;
    private readonly IRepository<DbRefreshToken> _refreshTokenRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ITokenService _tokenService;
    private readonly SessionRevoker _sessionRevoker;
    private readonly TimeProvider _timeProvider;

    public AuthService(
        IRepository<DbUser> userRepository,
        IRepository<DbRefreshToken> refreshTokenRepository,
        IPasswordHasher passwordHasher,
        ITokenService tokenService,
        SessionRevoker sessionRevoker,
        TimeProvider timeProvider)
    {
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _passwordHasher = passwordHasher;
        _tokenService = tokenService;
        _sessionRevoker = sessionRevoker;
        _timeProvider = timeProvider;
    }

    /// <inheritdoc />
    public async Task<AuthTokensResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var now = _timeProvider.GetUtcNow();

        var user = await _userRepository.GetAsync(
            new UserByEmailSpecification(EmailNormalizer.Normalize(request.Email), forUpdate: true),
            cancellationToken);

        if (user is null || !user.IsActive)
        {
            throw new UnauthorizedException(InvalidCredentialsMessage);
        }

        if (user.LockoutEndUtc > now)
        {
            throw new UnauthorizedException(
                $"Слишком много неудачных попыток входа. Повторите после {user.LockoutEndUtc:HH:mm} UTC.");
        }

        if (!_passwordHasher.Verify(user.PasswordHash, request.Password, out var rehashNeeded))
        {
            user.AccessFailedCount++;
            if (user.AccessFailedCount >= MaxFailedAttempts)
            {
                user.LockoutEndUtc = now.Add(LockoutDuration);
                user.AccessFailedCount = 0;
            }

            await _userRepository.SaveChangesAsync(cancellationToken);
            throw new UnauthorizedException(InvalidCredentialsMessage);
        }

        if (rehashNeeded)
        {
            user.PasswordHash = _passwordHasher.Hash(request.Password);
        }

        user.AccessFailedCount = 0;
        user.LockoutEndUtc = null;
        user.LastLoginAtUtc = now;

        var response = await IssueTokensAsync(user, now, cancellationToken);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return response;
    }

    /// <inheritdoc />
    public async Task<AuthTokensResponse> RefreshAsync(
        RefreshTokenRequest request,
        CancellationToken cancellationToken = default)
    {
        var now = _timeProvider.GetUtcNow();

        var token = await _refreshTokenRepository.GetAsync(
            new RefreshTokenByHashSpecification(_tokenService.HashRefreshToken(request.RefreshToken)),
            cancellationToken)
            ?? throw new UnauthorizedException(InvalidSessionMessage);

        if (token.RevokedAtUtc is not null)
        {
            // Заменённый токен пришёл повторно: его, вероятно, украли. Завершаем все сессии пользователя.
            if (token.ReplacedByTokenHash is not null)
            {
                await _sessionRevoker.RevokeAllAsync(token.UserId, now, cancellationToken);
                await _refreshTokenRepository.SaveChangesAsync(cancellationToken);
            }

            throw new UnauthorizedException(InvalidSessionMessage);
        }

        if (token.ExpiresAtUtc <= now || !token.User.IsActive)
        {
            throw new UnauthorizedException(InvalidSessionMessage);
        }

        var response = await IssueTokensAsync(token.User, now, cancellationToken);

        token.RevokedAtUtc = now;
        token.ReplacedByTokenHash = _tokenService.HashRefreshToken(response.RefreshToken);

        await _refreshTokenRepository.SaveChangesAsync(cancellationToken);

        return response;
    }

    /// <inheritdoc />
    public async Task LogoutAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default)
    {
        var token = await _refreshTokenRepository.GetAsync(
            new RefreshTokenByHashSpecification(_tokenService.HashRefreshToken(request.RefreshToken)),
            cancellationToken);

        if (token is null || token.RevokedAtUtc is not null)
        {
            return;
        }

        token.RevokedAtUtc = _timeProvider.GetUtcNow();
        await _refreshTokenRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task<UserResponse> GetCurrentUserAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.FindAsync(
            new UserByIdSpecification(userId),
            u => new UserResponse
            {
                Id = u.Id,
                Email = u.Email,
                FullName = u.FullName,
                Role = UserRoleMapping.ToContract(u.Role),
                IsActive = u.IsActive,
                LockoutEndUtc = u.LockoutEndUtc,
                CreatedAtUtc = u.CreatedAtUtc,
                LastLoginAtUtc = u.LastLoginAtUtc,
            },
            cancellationToken);

        if (user is null || !user.IsActive)
        {
            throw new UnauthorizedException(InvalidSessionMessage);
        }

        return user;
    }

    /// <inheritdoc />
    public async Task<AuthTokensResponse> ChangePasswordAsync(
        Guid userId,
        ChangePasswordRequest request,
        CancellationToken cancellationToken = default)
    {
        var now = _timeProvider.GetUtcNow();

        var user = await _userRepository.GetAsync(new UserByIdSpecification(userId, forUpdate: true), cancellationToken);
        if (user is null || !user.IsActive)
        {
            throw new UnauthorizedException(InvalidSessionMessage);
        }

        if (!_passwordHasher.Verify(user.PasswordHash, request.CurrentPassword, out _))
        {
            throw new ValidationException("currentPassword", "Текущий пароль указан неверно.");
        }

        if (request.NewPassword == request.CurrentPassword)
        {
            throw new ValidationException("newPassword", "Новый пароль должен отличаться от текущего.");
        }

        PasswordPolicy.EnsureValid(request.NewPassword, "newPassword");

        user.PasswordHash = _passwordHasher.Hash(request.NewPassword);
        await _sessionRevoker.RevokeAllAsync(user.Id, now, cancellationToken);

        var response = await IssueTokensAsync(user, now, cancellationToken);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return response;
    }

    /// <summary>
    /// Выпускает access-токен и новый refresh-токен (добавляется в контекст, сохраняет вызывающий код).
    /// </summary>
    private async Task<AuthTokensResponse> IssueTokensAsync(
        DbUser user,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var accessToken = _tokenService.CreateAccessToken(user);
        var refreshToken = _tokenService.GenerateRefreshToken();
        var refreshExpiresAt = now.Add(_tokenService.RefreshTokenLifetime);

        await _refreshTokenRepository.AddAsync(new DbRefreshToken
        {
            Id = Guid.CreateVersion7(),
            UserId = user.Id,
            TokenHash = _tokenService.HashRefreshToken(refreshToken),
            CreatedAtUtc = now,
            ExpiresAtUtc = refreshExpiresAt,
        }, cancellationToken);

        return new AuthTokensResponse
        {
            AccessToken = accessToken.Token,
            AccessTokenExpiresAtUtc = accessToken.ExpiresAtUtc,
            RefreshToken = refreshToken,
            RefreshTokenExpiresAtUtc = refreshExpiresAt,
            User = new UserResponse
            {
                Id = user.Id,
                Email = user.Email,
                FullName = user.FullName,
                Role = UserRoleMapping.ToContract(user.Role),
                IsActive = user.IsActive,
                LockoutEndUtc = user.LockoutEndUtc,
                CreatedAtUtc = user.CreatedAtUtc,
                LastLoginAtUtc = user.LastLoginAtUtc,
            },
        };
    }
}
