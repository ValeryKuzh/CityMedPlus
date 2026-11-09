using System.Linq.Expressions;
using Content.Application.News.Interfaces;
using Content.Application.News.Specifications;
using Content.Contracts.News.Requests;
using Content.Contracts.News.Responses;
using Content.Domain.Entities;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Persistence;

namespace Content.Application.News.Services;

internal class NewsService : INewsService
{
    private readonly IRepository<DbNewsArticle> _newsRepository;
    private readonly INewsCoverService _coverService;

    public NewsService(IRepository<DbNewsArticle> newsRepository, INewsCoverService coverService)
    {
        _newsRepository = newsRepository;
        _coverService = coverService;
    }

    /// <inheritdoc />
    public async Task<NewsPageResponse> GetPageAsync(GetNewsRequest request, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;

        var total = await _newsRepository.CountAsync(new PublishedNewsSpecification(now), cancellationToken);
        var items = await _newsRepository.FindCollectionAsync(
            new PublishedNewsPageSpecification(now, request.Page, request.PageSize),
            ToListItem,
            cancellationToken);

        return new NewsPageResponse { Items = items, Total = total, Page = request.Page, PageSize = request.PageSize };
    }

    /// <inheritdoc />
    public async Task<NewsDetailsResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _newsRepository.FindAsync(
            new PublishedNewsByIdSpecification(id, DateTime.UtcNow),
            a => new NewsDetailsResponse
            {
                Id = a.Id,
                Title = a.Title,
                Summary = a.Summary,
                Body = a.Body,
                CoverUrl = a.CoverUrl,
                PublishedAt = a.PublishedAtUtc ?? a.CreatedAtUtc,
            },
            cancellationToken)
        ?? throw NotFoundException.For("новость", id);

    /// <inheritdoc />
    public Task<IReadOnlyList<NewsManageItemResponse>> GetManagedAsync(GetManagedNewsRequest filter, CancellationToken cancellationToken = default) =>
        _newsRepository.FindCollectionAsync(
            new ManagedNewsSpecification(filter.Status),
            a => new NewsManageItemResponse
            {
                Id = a.Id,
                Title = a.Title,
                Summary = a.Summary,
                CoverUrl = a.CoverUrl,
                IsPublished = a.IsPublished,
                PublishedAt = a.PublishedAtUtc,
                UpdatedAt = a.UpdatedAtUtc,
            },
            cancellationToken);

    /// <inheritdoc />
    public async Task<NewsManageDetailsResponse> GetManagedByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _newsRepository.FindAsync(
            new NewsByIdSpecification(id),
            a => new NewsManageDetailsResponse
            {
                Id = a.Id,
                Title = a.Title,
                Summary = a.Summary,
                Body = a.Body,
                CoverUrl = a.CoverUrl,
                IsPublished = a.IsPublished,
                PublishedAt = a.PublishedAtUtc,
                UpdatedAt = a.UpdatedAtUtc,
            },
            cancellationToken)
        ?? throw NotFoundException.For("новость", id);

    /// <inheritdoc />
    public async Task<int> CreateAsync(NewsRequest request, CancellationToken cancellationToken = default)
    {
        var title = Guard.NotBlank(request.Title, "title");
        var now = DateTime.UtcNow;

        var article = new DbNewsArticle
        {
            Title = title,
            CreatedAtUtc = now,
        };
        Apply(article, request, now);

        await _newsRepository.AddAsync(article, cancellationToken);
        await _newsRepository.SaveChangesAsync(cancellationToken);

        return article.Id;
    }

    /// <inheritdoc />
    public async Task UpdateAsync(int id, NewsRequest request, CancellationToken cancellationToken = default)
    {
        var article = await _newsRepository.GetAsync(new NewsByIdSpecification(id, forUpdate: true), cancellationToken)
                      ?? throw NotFoundException.For("новость", id);

        var title = Guard.NotBlank(request.Title, "title");
        var now = DateTime.UtcNow;

        article.Title = title;
        Apply(article, request, now);

        await _newsRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var article = await _newsRepository.GetAsync(new NewsByIdSpecification(id, forUpdate: true), cancellationToken)
                      ?? throw NotFoundException.For("новость", id);

        var coverKey = article.CoverKey;
        _newsRepository.Remove(article);
        await _newsRepository.SaveChangesAsync(cancellationToken);

        await _coverService.DeleteStoredFileAsync(coverKey);
    }

    private static readonly Expression<Func<DbNewsArticle, NewsListItemResponse>> ToListItem = a => new NewsListItemResponse
    {
        Id = a.Id,
        Title = a.Title,
        Summary = a.Summary,
        CoverUrl = a.CoverUrl,
        PublishedAt = a.PublishedAtUtc ?? a.CreatedAtUtc,
    };

    /// <summary>
    /// Переносит поля запроса в сущность (строки нормализуются). Публикация без даты получает текущий момент;
    /// пустая дата в запросе не стирает уже назначенную.
    /// </summary>
    private static void Apply(DbNewsArticle article, NewsRequest request, DateTime now)
    {
        article.Summary = request.Summary?.Trim() ?? "";
        article.Body = request.Body?.Trim() ?? "";
        article.IsPublished = request.IsPublished;
        article.PublishedAtUtc = request.PublishedAt?.UtcDateTime ?? article.PublishedAtUtc;
        if (article.IsPublished && article.PublishedAtUtc is null)
        {
            article.PublishedAtUtc = now;
        }

        article.UpdatedAtUtc = now;
    }
}
