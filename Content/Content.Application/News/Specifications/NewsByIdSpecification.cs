using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.News.Specifications;

internal class NewsByIdSpecification : BaseSpecification<DbNewsArticle>
{
    public NewsByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(a => a.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
