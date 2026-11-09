using Shared.Application.Exceptions;

namespace Content.Application.News.Interfaces;

/// <summary>
/// Обложка новости в файловом хранилище.
/// </summary>
public interface INewsCoverService
{
    /// <summary>
    /// Загружает новую обложку и ставит её новости; прежний файл из хранилища удаляется.
    /// </summary>
    /// <param name="newsId">Идентификатор новости.</param>
    /// <param name="content">Содержимое файла (поток читается, но не закрывается).</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <returns>Публичная ссылка на обложку.</returns>
    /// <exception cref="NotFoundException">Новость не найдена.</exception>
    /// <exception cref="ValidationException">Файл пустой, слишком большой или не JPEG/PNG/WebP.</exception>
    Task<string> SetCoverAsync(int newsId, Stream content, CancellationToken cancellationToken = default);

    /// <summary>
    /// Убирает обложку новости; файл из хранилища удаляется. Если обложки нет, ничего не делает.
    /// </summary>
    /// <exception cref="NotFoundException">Новость не найдена.</exception>
    Task RemoveCoverAsync(int newsId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Удаляет файл из хранилища. Ошибка удаления только логируется: лишний файл не критичен.
    /// </summary>
    /// <param name="key">Ключ файла; null — ничего не делать.</param>
    Task DeleteStoredFileAsync(string? key);
}
