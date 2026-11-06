namespace Doctor.Application.Doctors.Photos;

/// <summary>
/// Ограничения на фото врача.
/// </summary>
public static class DoctorPhotoRules
{
    /// <summary>Максимальный размер файла — 5 МБ: с запасом для фото с телефона.</summary>
    public const long MaxFileSizeBytes = 5 * 1024 * 1024;

    /// <summary>Лимит тела HTTP-запроса: файл плюс заголовки multipart.</summary>
    public const long MaxRequestSizeBytes = MaxFileSizeBytes + 64 * 1024;

    /// <summary>Имя поля формы с файлом.</summary>
    public const string FormFieldName = "file";

    /// <summary>Папка в хранилище: <c>doctors/{id}/{уникальное имя}</c>.</summary>
    internal static string BuildKey(int doctorId, string extension) =>
        $"doctors/{doctorId}/{Guid.CreateVersion7():N}{extension}";
}
