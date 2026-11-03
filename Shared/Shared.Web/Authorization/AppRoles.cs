namespace Shared.Web.Authorization;

/// <summary>
/// Роли сотрудников — значения claim "role" в JWT, который выдаёт Identity-сервис.
/// </summary>
/// <remarks>
/// Должны совпадать с именами значений Identity.Domain.Enums.DbUserRole:
/// Identity-сервис записывает в токен имя роли как есть.
/// </remarks>
public static class AppRoles
{
    /// <summary>Администратор: управление пользователями и всё, что доступно менеджеру.</summary>
    public const string Administrator = "Administrator";

    /// <summary>Менеджер: врачи, специальности, расписание, контент сайта.</summary>
    public const string Manager = "Manager";
}
