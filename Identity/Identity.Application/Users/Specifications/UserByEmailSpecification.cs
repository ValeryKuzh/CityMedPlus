using Identity.Domain.Entities;
using Shared.Persistence;

namespace Identity.Application.Users.Specifications;

/// <summary>Пользователь по нормализованному email (кроме указанного).</summary>
internal class UserByEmailSpecification : BaseSpecification<DbUser>
{
    /// <param name="normalizedEmail">Email в нижнем регистре без пробелов по краям.</param>
    /// <param name="forUpdate">Загрузить с отслеживанием изменений.</param>
    /// <param name="exceptId">Исключить пользователя с этим идентификатором (проверка уникальности при изменении).</param>
    public UserByEmailSpecification(string normalizedEmail, bool forUpdate = false, Guid? exceptId = null)
    {
        Filter(u => u.NormalizedEmail == normalizedEmail);
        if (exceptId is { } id)
        {
            Filter(u => u.Id != id);
        }

        if (forUpdate)
        {
            AsTracking();
        }
    }
}
