using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.News.Specifications;

/// <summary>Новости, видимые на сайте: опубликованные, дата публикации уже наступила.</summary>
internal class PublishedNewsSpecification : BaseSpecification<DbNewsArticle>
{
    public PublishedNewsSpecification(DateTime nowUtc)
    {
        Filter(a => a.IsPublished && a.PublishedAtUtc != null && a.PublishedAtUtc <= nowUtc);
    }
}
