namespace Shared.Storage;

/// <summary>
/// Файловое хранилище с публичными ссылками на файлы (фото врачей, картинки новостей и т.п.).
/// </summary>
public interface IFileStorage
{
    /// <summary>
    /// Загружает файл под заданным ключом (перезаписывает, если ключ уже занят).
    /// </summary>
    /// <param name="request">Содержимое, ключ и тип файла.</param>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns>Сведения о сохранённом файле, включая публичную ссылку.</returns>
    Task<StoredFile> UploadAsync(FileUploadRequest request, CancellationToken ct = default);

    /// <summary>
    /// Удаляет файл. Отсутствие файла ошибкой не считается.
    /// </summary>
    /// <param name="key">Ключ файла в хранилище.</param>
    /// <param name="ct">Токен отмены операции.</param>
    Task DeleteAsync(string key, CancellationToken ct = default);

    /// <summary>
    /// Публичная ссылка на файл по его ключу.
    /// </summary>
    /// <param name="key">Ключ файла в хранилище.</param>
    string GetPublicUrl(string key);

    /// <summary>
    /// Определяет, ведёт ли ссылка на файл из этого хранилища, и возвращает его ключ.
    /// Нужно, чтобы удалять старые файлы при замене и не трогать внешние ссылки.
    /// </summary>
    /// <param name="url">Ссылка (может быть внешней или пустой).</param>
    /// <param name="key">Ключ файла, если ссылка ведёт в это хранилище.</param>
    /// <returns><c>true</c>, если файл лежит в этом хранилище.</returns>
    bool TryGetKey(string? url, out string key);
}
