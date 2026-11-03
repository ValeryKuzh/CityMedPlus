using Identity.Domain.Entities;
using Identity.Domain.Enums;
using Shared.Persistence;

namespace Identity.Application.Users.Specifications;

/// <summary>Активные администраторы, кроме указанного пользователя.</summary>
internal class OtherActiveAdministratorsSpecification : BaseSpecification<DbUser>
{
    public OtherActiveAdministratorsSpecification(Guid exceptUserId)
    {
        Filter(u => u.Id != exceptUserId && u.IsActive && u.Role == DbUserRole.Administrator);
    }
}
