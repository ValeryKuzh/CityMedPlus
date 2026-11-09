namespace Content.Application.News.Covers;

/// <summary>
/// Ограничения на обложку новости.
/// </summary>
public static class NewsCoverRules
{
    /// <summary>Максимальный размер файла — 5 МБ.</summary>
    public const long MaxFileSizeBytes = 5 * 1024 * 1024;

    /// <summary>Лимит тела HTTP-запроса: файл плюс заголовки multipart.</summary>
    public const long MaxRequestSizeBytes = MaxFileSizeBytes + 64 * 1024;

    /// <summary>Имя поля формы с файлом.</summary>
    public const string FormFieldName = "file";

    /// <summary>Папка в хранилище: <c>news/{id}/{уникальное имя}</c> (отдельно от фото врачей).</summary>
    internal static string BuildKey(int newsId, string extension) =>
        $"news/{newsId}/{Guid.CreateVersion7():N}{extension}";
}
