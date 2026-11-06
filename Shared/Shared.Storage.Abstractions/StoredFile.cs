namespace Shared.Storage;

/// <summary>
/// Файл, сохранённый в хранилище.
/// </summary>
/// <param name="Key">Ключ файла в хранилище.</param>
/// <param name="Url">Публичная ссылка на файл.</param>
/// <param name="ContentType">MIME-тип.</param>
/// <param name="Size">Размер в байтах.</param>
public record StoredFile(string Key, string Url, string ContentType, long Size);
