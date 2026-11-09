using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.News.Specifications;

internal class PublishedNewsByIdSpecification : BaseSpecification<DbNewsArticle>
{
    public PublishedNewsByIdSpecification(int id, DateTime nowUtc)
    {
        Filter(a => a.Id == id);
        Filter(a => a.IsPublished && a.PublishedAtUtc != null && a.PublishedAtUtc <= nowUtc);
    }
}
