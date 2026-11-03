namespace Shared.Web.Authorization;

/// <summary>
/// Имена claim в JWT (короткие имена из RFC 7519 / OpenID Connect, без преобразования в схемы WS-*).
/// </summary>
public static class AppClaimTypes
{
    /// <summary>Идентификатор пользователя (Guid).</summary>
    public const string UserId = "sub";

    /// <summary>Email пользователя.</summary>
    public const string Email = "email";

    /// <summary>Отображаемое имя.</summary>
    public const string Name = "name";

    /// <summary>Роль.</summary>
    public const string Role = "role";
}
