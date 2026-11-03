namespace Identity.Domain.Enums;

/// <summary>
/// Роль сотрудника. Имя значения записывается в JWT (claim "role") и в БД,
/// поэтому должно совпадать с константами Shared.Web.Authorization.AppRoles.
/// </summary>
public enum DbUserRole
{
    /// <summary>Администратор: управление пользователями и всё, что доступно менеджеру.</summary>
    Administrator = 1,

    /// <summary>Менеджер: расписание врачей и контент сайта.</summary>
    Manager = 2,
}
