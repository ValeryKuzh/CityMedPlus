using Shared.Application.Exceptions;

namespace Doctor.Application.Doctors.Interfaces;

/// <summary>
/// Фото врача в файловом хранилище.
/// </summary>
public interface IDoctorPhotoService
{
    /// <summary>
    /// Загружает новое фото и ставит его врачу; прежнее фото из хранилища удаляется.
    /// </summary>
    /// <param name="doctorId">Идентификатор врача.</param>
    /// <param name="content">Содержимое файла (поток читается, но не закрывается).</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <exception cref="NotFoundException">Врач не найден.</exception>
    /// <exception cref="ValidationException">Файл пустой, слишком большой или не JPEG/PNG/WebP.</exception>
    Task SetPhotoAsync(int doctorId, Stream content, CancellationToken cancellationToken = default);

    /// <summary>
    /// Убирает фото врача (на сайте будут инициалы); файл из хранилища удаляется.
    /// </summary>
    /// <exception cref="NotFoundException">Врач не найден.</exception>
    Task RemovePhotoAsync(int doctorId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Удаляет файл фото из хранилища, если ссылка ведёт в наше хранилище (внешние ссылки не трогаются).
    /// Ошибка удаления только логируется: лишний файл в хранилище не критичен.
    /// </summary>
    /// <param name="photoUrl">Ссылка на фото, которое больше никому не нужно.</param>
    Task DeleteStoredFileAsync(string? photoUrl);
}
