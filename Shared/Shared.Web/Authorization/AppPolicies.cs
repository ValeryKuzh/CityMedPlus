namespace Shared.Web.Authorization;

/// <summary>
/// Политики доступа: контроллеры ссылаются на политику (что можно делать),
/// а не на конкретные роли — состав ролей политики меняется в одном месте.
/// </summary>
public static class AppPolicies
{
    /// <summary>Управление контентом: врачи, специальности, расписание. Менеджер и администратор.</summary>
    public const string ContentManagement = "ContentManagement";

    /// <summary>Управление учётными записями сотрудников. Только администратор.</summary>
    public const string UserManagement = "UserManagement";

    /// <summary>Настройка клиники: врачи, услуги, кабинеты, контакты, страницы о центре и ДМС. Только администратор.</summary>
    public const string ClinicSetup = "ClinicSetup";
}
