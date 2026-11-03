using Identity.Application.Common.Abstractions;
using Identity.Application.Common.Security;
using Identity.Application.Users.Interfaces;
using Identity.Domain.Entities;
using Identity.Domain.Enums;
using Shared.Persistence;

namespace Identity.Application.Users.Services;

/// <inheritdoc />
internal class AdministratorBootstrapper : IAdministratorBootstrapper
{
    private readonly IRepository<DbUser> _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly TimeProvider _timeProvider;

    public AdministratorBootstrapper(
        IRepository<DbUser> userRepository,
        IPasswordHasher passwordHasher,
        TimeProvider timeProvider)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _timeProvider = timeProvider;
    }

    /// <inheritdoc />
    public async Task<bool> EnsureAdministratorAsync(
        string email,
        string password,
        string fullName,
        CancellationToken cancellationToken = default)
    {
        if (await _userRepository.AnyAsync(new BaseSpecification<DbUser>(), cancellationToken))
        {
            return false;
        }

        PasswordPolicy.EnsureValid(password, "Identity:BootstrapAdministrator:Password");

        await _userRepository.AddAsync(new DbUser
        {
            Id = Guid.CreateVersion7(),
            Email = email.Trim(),
            NormalizedEmail = EmailNormalizer.Normalize(email),
            FullName = fullName.Trim(),
            PasswordHash = _passwordHasher.Hash(password),
            Role = DbUserRole.Administrator,
            IsActive = true,
            CreatedAtUtc = _timeProvider.GetUtcNow(),
        }, cancellationToken);

        await _userRepository.SaveChangesAsync(cancellationToken);
        return true;
    }
}
