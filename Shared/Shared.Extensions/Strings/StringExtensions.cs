namespace Shared.Extensions.Strings;

public static class StringExtensions
{
    /// <summary>
    /// Обрезает пробелы по краям; пустую или состоящую из пробелов строку превращает в <c>null</c>.
    /// Для необязательных текстовых полей: "" и "   " из формы сохраняются как отсутствие значения.
    /// </summary>
    public static string? TrimToNull(this string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
