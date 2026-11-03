using Identity.Domain.Entities;
using Shared.Persistence;

namespace Identity.Application.Users.Specifications;

/// <summary>Все пользователи: сначала активные, затем по ФИО.</summary>
internal class AllUsersSpecification : BaseSpecification<DbUser>
{
    public AllUsersSpecification()
    {
        ApplyOrderBy(q => q
            .OrderByDescending(u => u.IsActive)
            .ThenBy(u => u.FullName)
            .ThenBy(u => u.Email));
    }
}
