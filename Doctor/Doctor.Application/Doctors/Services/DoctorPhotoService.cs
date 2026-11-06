using Doctor.Application.Doctors.Interfaces;
using Doctor.Application.Doctors.Photos;
using Doctor.Application.Doctors.Specifications;
using Doctor.Domain.Entities;
using Microsoft.Extensions.Logging;
using Shared.Application.Exceptions;
using Shared.Persistence;
using Shared.Storage;
using Shared.Storage.Images;

namespace Doctor.Application.Doctors.Services;

internal class DoctorPhotoService : IDoctorPhotoService
{
    private const string FileField = DoctorPhotoRules.FormFieldName;

    private readonly IRepository<DbDoctor> _doctorRepository;
    private readonly IFileStorage _storage;
    private readonly ILogger<DoctorPhotoService> _logger;

    public DoctorPhotoService(IRepository<DbDoctor> doctorRepository, IFileStorage storage, ILogger<DoctorPhotoService> logger)
    {
        _doctorRepository = doctorRepository;
        _storage = storage;
        _logger = logger;
    }

    /// <inheritdoc />
    public async Task SetPhotoAsync(int doctorId, Stream content, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(content);

        var doctor = await GetDoctorAsync(doctorId, cancellationToken);

        // Читаем в память с ограничением: размер из заголовков запроса задаёт клиент
        await using var buffer = await ReadLimitedAsync(content, cancellationToken);
        var format = ImageFormatDetector.Detect(buffer.GetBuffer().AsSpan(0, (int)Math.Min(buffer.Length, ImageFormatDetector.HeaderLength)))
                     ?? throw new ValidationException(FileField, "Поддерживаются только изображения JPEG, PNG и WebP.");

        var stored = await _storage.UploadAsync(new FileUploadRequest
        {
            Content = buffer,
            Key = DoctorPhotoRules.BuildKey(doctorId, ImageFormatDetector.GetExtension(format)),
            ContentType = ImageFormatDetector.GetContentType(format),
        }, cancellationToken);

        var previousUrl = doctor.PhotoUrl;
        doctor.PhotoUrl = stored.Url;

        try
        {
            await _doctorRepository.SaveChangesAsync(cancellationToken);
        }
        catch
        {
            // Запись в БД не прошла — не оставляем в хранилище файл, на который никто не ссылается
            await DeleteQuietlyAsync(stored.Key);
            throw;
        }

        await DeleteStoredQuietlyAsync(previousUrl);
    }

    /// <inheritdoc />
    public async Task RemovePhotoAsync(int doctorId, CancellationToken cancellationToken = default)
    {
        var doctor = await GetDoctorAsync(doctorId, cancellationToken);
        if (doctor.PhotoUrl is null)
        {
            return;
        }

        var previousUrl = doctor.PhotoUrl;
        doctor.PhotoUrl = null;
        await _doctorRepository.SaveChangesAsync(cancellationToken);

        await DeleteStoredQuietlyAsync(previousUrl);
    }

    /// <inheritdoc />
    public Task DeleteStoredFileAsync(string? photoUrl) => DeleteStoredQuietlyAsync(photoUrl);

    private async Task<DbDoctor> GetDoctorAsync(int doctorId, CancellationToken cancellationToken) =>
        await _doctorRepository.GetAsync(new DoctorForPhotoSpecification(doctorId), cancellationToken)
        ?? throw NotFoundException.For("врач", doctorId);

    private static async Task<MemoryStream> ReadLimitedAsync(Stream content, CancellationToken cancellationToken)
    {
        var buffer = new MemoryStream();
        var chunk = new byte[81920];
        int read;

        while ((read = await content.ReadAsync(chunk, cancellationToken)) > 0)
        {
            if (buffer.Length + read > DoctorPhotoRules.MaxFileSizeBytes)
            {
                await buffer.DisposeAsync();
                throw new ValidationException(FileField, $"Файл больше {DoctorPhotoRules.MaxFileSizeBytes / (1024 * 1024)} МБ.");
            }

            buffer.Write(chunk, 0, read);
        }

        if (buffer.Length == 0)
        {
            await buffer.DisposeAsync();
            throw new ValidationException(FileField, "Файл пустой.");
        }

        buffer.Position = 0;
        return buffer;
    }

    /// <summary>Удаляет прежний файл, только если он из нашего хранилища (внешние ссылки не трогаем).</summary>
    private async Task DeleteStoredQuietlyAsync(string? url)
    {
        if (_storage.TryGetKey(url, out var key))
        {
            await DeleteQuietlyAsync(key);
        }
    }

    /// <summary>
    /// Ошибка удаления старого файла не должна отменять уже сохранённое изменение —
    /// останется лишний файл в хранилище, это не критично.
    /// </summary>
    private async Task DeleteQuietlyAsync(string key)
    {
        try
        {
            await _storage.DeleteAsync(key);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Не удалось удалить файл {Key} из хранилища", key);
        }
    }
}
