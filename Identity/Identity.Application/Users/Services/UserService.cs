using Identity.Application.Auth.Services;
using Identity.Application.Common.Abstractions;
using Identity.Application.Common.Security;
using Identity.Application.Users.Interfaces;
using Identity.Application.Users.Mappings;
using Identity.Application.Users.Specifications;
using Identity.Contracts.Users.Requests;
using Identity.Contracts.Users.Responses;
using Identity.Domain.Entities;
using Identity.Domain.Enums;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Persistence;

namespace Identity.Application.Users.Services;

/// <inheritdoc />
internal class UserService : IUserService
{
    private readonly IRepository<DbUser> _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly SessionRevoker _sessionRevoker;
    private readonly TimeProvider _timeProvider;

    public UserService(
        IRepository<DbUser> userRepository,
        IPasswordHasher passwordHasher,
        SessionRevoker sessionRevoker,
        TimeProvider timeProvider)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _sessionRevoker = sessionRevoker;
        _timeProvider = timeProvider;
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<UserResponse>> GetAllAsync(CancellationToken cancellationToken = default) =>
        _userRepository.FindCollectionAsync(
            new AllUsersSpecification(),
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

    /// <inheritdoc />
    public async Task<UserResponse> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        await _userRepository.FindAsync(
            new UserByIdSpecification(id),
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
            cancellationToken)
        ?? throw NotFoundException.For("пользователь", id);

    /// <inheritdoc />
    public async Task<Guid> CreateAsync(CreateUserRequest request, CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim();
        var normalizedEmail = EmailNormalizer.Normalize(email);
        await EnsureEmailIsFreeAsync(normalizedEmail, exceptId: null, cancellationToken);

        PasswordPolicy.EnsureValid(request.Password, "password");

        var user = new DbUser
        {
            Id = Guid.CreateVersion7(),
            Email = email,
            NormalizedEmail = normalizedEmail,
            FullName = Guard.NotBlank(request.FullName, "fullName"),
            PasswordHash = _passwordHasher.Hash(request.Password),
            Role = UserRoleMapping.ToDomain(request.Role),
            IsActive = true,
            CreatedAtUtc = _timeProvider.GetUtcNow(),
        };

        await _userRepository.AddAsync(user, cancellationToken);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return user.Id;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(
        Guid id,
        UpdateUserRequest request,
        Guid currentUserId,
        CancellationToken cancellationToken = default)
    {
        var user = await GetForUpdateAsync(id, cancellationToken);

        var email = request.Email.Trim();
        var normalizedEmail = EmailNormalizer.Normalize(email);
        await EnsureEmailIsFreeAsync(normalizedEmail, exceptId: id, cancellationToken);

        var newRole = UserRoleMapping.ToDomain(request.Role);
        var losesAdministratorRights = user.Role == DbUserRole.Administrator && user.IsActive
                                       && (newRole != DbUserRole.Administrator || !request.IsActive);

        if (losesAdministratorRights)
        {
            await EnsureCanRemoveAdministratorAsync(user, currentUserId, cancellationToken);
        }

        var endSessions = user.Role != newRole || (user.IsActive && !request.IsActive);

        user.Email = email;
        user.NormalizedEmail = normalizedEmail;
        user.FullName = Guard.NotBlank(request.FullName, "fullName");
        user.Role = newRole;
        user.IsActive = request.IsActive;

        if (endSessions)
        {
            await _sessionRevoker.RevokeAllAsync(user.Id, _timeProvider.GetUtcNow(), cancellationToken);
        }

        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task ResetPasswordAsync(
        Guid id,
        ResetPasswordRequest request,
        CancellationToken cancellationToken = default)
    {
        var user = await GetForUpdateAsync(id, cancellationToken);

        PasswordPolicy.EnsureValid(request.NewPassword, "newPassword");

        user.PasswordHash = _passwordHasher.Hash(request.NewPassword);
        user.AccessFailedCount = 0;
        user.LockoutEndUtc = null;
        await _sessionRevoker.RevokeAllAsync(user.Id, _timeProvider.GetUtcNow(), cancellationToken);

        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task UnlockAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var user = await GetForUpdateAsync(id, cancellationToken);

        user.AccessFailedCount = 0;
        user.LockoutEndUtc = null;

        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeactivateAsync(Guid id, Guid currentUserId, CancellationToken cancellationToken = default)
    {
        var user = await GetForUpdateAsync(id, cancellationToken);
        if (!user.IsActive)
        {
            return;
        }

        if (user.Role == DbUserRole.Administrator)
        {
            await EnsureCanRemoveAdministratorAsync(user, currentUserId, cancellationToken);
        }

        user.IsActive = false;
        await _sessionRevoker.RevokeAllAsync(user.Id, _timeProvider.GetUtcNow(), cancellationToken);

        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<DbUser> GetForUpdateAsync(Guid id, CancellationToken cancellationToken) =>
        await _userRepository.GetAsync(new UserByIdSpecification(id, forUpdate: true), cancellationToken)
        ?? throw NotFoundException.For("пользователь", id);

    private async Task EnsureEmailIsFreeAsync(string normalizedEmail, Guid? exceptId, CancellationToken cancellationToken)
    {
        if (await _userRepository.AnyAsync(new UserByEmailSpecification(normalizedEmail, exceptId: exceptId), cancellationToken))
        {
            throw new ConflictException($"Пользователь с email {normalizedEmail} уже существует.");
        }
    }

    /// <summary>
    /// Администратор не может лишить прав сам себя, и в системе должен остаться хотя бы один активный администратор.
    /// </summary>
    private async Task EnsureCanRemoveAdministratorAsync(DbUser user, Guid currentUserId, CancellationToken cancellationToken)
    {
        if (user.Id == currentUserId)
        {
            throw new ConflictException(
                "Нельзя снять с себя роль администратора или отключить свою учётную запись. " +
                "Это может сделать другой администратор.");
        }

        if (!await _userRepository.AnyAsync(new OtherActiveAdministratorsSpecification(user.Id), cancellationToken))
        {
            throw new ConflictException("В системе должен остаться хотя бы один активный администратор.");
        }
    }
}
