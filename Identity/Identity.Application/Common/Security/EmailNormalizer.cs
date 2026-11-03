namespace Identity.Application.Common.Security;

/// <summary>
/// Приведение email к единому виду для поиска и проверки уникальности.
/// </summary>
internal static class EmailNormalizer
{
    public static string Normalize(string email) => email.Trim().ToLowerInvariant();
}
