namespace Identity.Contracts.Users;

/// <summary>
/// Роль сотрудника. В JSON передаётся строкой: "Administrator", "Manager".
/// </summary>
/// <remarks>Значения должны совпадать с Identity.Domain.Enums.DbUserRole.</remarks>
public enum UserRole
{
    /// <summary>Администратор: управление пользователями и всё, что доступно менеджеру.</summary>
    Administrator = 1,

    /// <summary>Менеджер: расписание врачей и контент сайта.</summary>
    Manager = 2,
}
