using Content.Domain.Entities;
using Shared.Persistence;

namespace Content.Application.Contacts.Specifications;

internal class SiteSettingByKeySpecification : BaseSpecification<DbSiteSetting>
{
    public SiteSettingByKeySpecification(string key, bool forUpdate = false)
    {
        Filter(s => s.Key == key);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
