using Identity.Domain.Entities;
using Shared.Persistence;

namespace Identity.Application.Users.Specifications;

/// <summary>Пользователь по идентификатору.</summary>
internal class UserByIdSpecification : BaseSpecification<DbUser>
{
    /// <param name="id">Идентификатор.</param>
    /// <param name="forUpdate">Загрузить с отслеживанием изменений.</param>
    public UserByIdSpecification(Guid id, bool forUpdate = false)
    {
        Filter(u => u.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
