using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.News.Specifications;

/// <summary>Страница видимых на сайте новостей: новые сверху.</summary>
internal class PublishedNewsPageSpecification : BaseSpecification<DbNewsArticle>
{
    public PublishedNewsPageSpecification(DateTime nowUtc, int page, int pageSize)
    {
        Filter(a => a.IsPublished && a.PublishedAtUtc != null && a.PublishedAtUtc <= nowUtc);
        ApplyOrderBy(q => q.OrderByDescending(a => a.PublishedAtUtc).ThenByDescending(a => a.Id));
        ApplyPaging((page - 1) * pageSize, pageSize);
    }
}
