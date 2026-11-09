using Content.Contracts.News.Requests;
using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.News.Specifications;

/// <summary>Новости для админки по статусу: недавно изменённые сверху.</summary>
internal class ManagedNewsSpecification : BaseSpecification<DbNewsArticle>
{
    public ManagedNewsSpecification(NewsStatusFilter status)
    {
        switch (status)
        {
            case NewsStatusFilter.Published:
                Filter(a => a.IsPublished);
                break;
            case NewsStatusFilter.Draft:
                Filter(a => !a.IsPublished);
                break;
        }

        ApplyOrderBy(q => q.OrderByDescending(a => a.UpdatedAtUtc).ThenByDescending(a => a.Id));
    }
}
