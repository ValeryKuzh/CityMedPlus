using Content.Application.News.Covers;
using Content.Application.News.Interfaces;
using Content.Application.News.Specifications;
using Content.Domain.Entities;
using Microsoft.Extensions.Logging;
using Shared.Application.Exceptions;
using Shared.Persistence;
using Shared.Storage;
using Shared.Storage.Images;

namespace Content.Application.News.Services;

internal class NewsCoverService : INewsCoverService
{
    private const string FileField = NewsCoverRules.FormFieldName;

    private readonly IRepository<DbNewsArticle> _newsRepository;
    private readonly IFileStorage _storage;
    private readonly ILogger<NewsCoverService> _logger;

    public NewsCoverService(IRepository<DbNewsArticle> newsRepository, IFileStorage storage, ILogger<NewsCoverService> logger)
    {
        _newsRepository = newsRepository;
        _storage = storage;
        _logger = logger;
    }

    /// <inheritdoc />
    public async Task<string> SetCoverAsync(int newsId, Stream content, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(content);

        var article = await GetArticleAsync(newsId, cancellationToken);

        // Читаем в память с ограничением: размер из заголовков запроса задаёт клиент
        await using var buffer = await ReadLimitedAsync(content, cancellationToken);
        var format = ImageFormatDetector.Detect(buffer.GetBuffer().AsSpan(0, (int)Math.Min(buffer.Length, ImageFormatDetector.HeaderLength)))
                     ?? throw new ValidationException(FileField, "Поддерживаются только изображения JPEG, PNG и WebP.");

        var stored = await _storage.UploadAsync(new FileUploadRequest
        {
            Content = buffer,
            Key = NewsCoverRules.BuildKey(newsId, ImageFormatDetector.GetExtension(format)),
            ContentType = ImageFormatDetector.GetContentType(format),
        }, cancellationToken);

        var previousKey = article.CoverKey;
        article.CoverKey = stored.Key;
        article.CoverUrl = stored.Url;
        article.UpdatedAtUtc = DateTime.UtcNow;

        try
        {
            await _newsRepository.SaveChangesAsync(cancellationToken);
        }
        catch
        {
            // Запись в БД не прошла — не оставляем в хранилище файл, на который никто не ссылается
            await DeleteStoredFileAsync(stored.Key);
            throw;
        }

        await DeleteStoredFileAsync(previousKey);
        return stored.Url;
    }

    /// <inheritdoc />
    public async Task RemoveCoverAsync(int newsId, CancellationToken cancellationToken = default)
    {
        var article = await GetArticleAsync(newsId, cancellationToken);
        if (article.CoverKey is null)
        {
            return;
        }

        var previousKey = article.CoverKey;
        article.CoverKey = null;
        article.CoverUrl = null;
        article.UpdatedAtUtc = DateTime.UtcNow;
        await _newsRepository.SaveChangesAsync(cancellationToken);

        await DeleteStoredFileAsync(previousKey);
    }

    /// <inheritdoc />
    public async Task DeleteStoredFileAsync(string? key)
    {
        if (key is null)
        {
            return;
        }

        // Ошибка удаления не должна отменять уже сохранённое изменение:
        // останется лишний файл в хранилище, это не критично
        try
        {
            await _storage.DeleteAsync(key);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Не удалось удалить файл {Key} из хранилища", key);
        }
    }

    private async Task<DbNewsArticle> GetArticleAsync(int newsId, CancellationToken cancellationToken) =>
        await _newsRepository.GetAsync(new NewsByIdSpecification(newsId, forUpdate: true), cancellationToken)
        ?? throw NotFoundException.For("новость", newsId);

    private static async Task<MemoryStream> ReadLimitedAsync(Stream content, CancellationToken cancellationToken)
    {
        var buffer = new MemoryStream();
        var chunk = new byte[81920];
        int read;

        while ((read = await content.ReadAsync(chunk, cancellationToken)) > 0)
        {
            if (buffer.Length + read > NewsCoverRules.MaxFileSizeBytes)
            {
                await buffer.DisposeAsync();
                throw new ValidationException(FileField, $"Файл больше {NewsCoverRules.MaxFileSizeBytes / (1024 * 1024)} МБ.");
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
}
