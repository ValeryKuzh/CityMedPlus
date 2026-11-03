using Identity.Contracts.Users;
using Identity.Domain.Enums;

namespace Identity.Application.Users.Mappings;

/// <summary>
/// Преобразование между ролью контракта (<see cref="UserRole"/>) и доменной (<see cref="DbUserRole"/>).
/// </summary>
internal static class UserRoleMapping
{
    public static UserRole ToContract(DbUserRole role) => role switch
    {
        DbUserRole.Administrator => UserRole.Administrator,
        DbUserRole.Manager => UserRole.Manager,
        _ => throw new ArgumentOutOfRangeException(nameof(role), role, null),
    };

    public static DbUserRole ToDomain(UserRole role) => role switch
    {
        UserRole.Administrator => DbUserRole.Administrator,
        UserRole.Manager => DbUserRole.Manager,
        _ => throw new ArgumentOutOfRangeException(nameof(role), role, null),
    };
}
