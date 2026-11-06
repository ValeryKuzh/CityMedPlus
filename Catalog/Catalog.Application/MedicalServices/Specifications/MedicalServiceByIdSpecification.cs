using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.MedicalServices.Specifications;

internal class MedicalServiceByIdSpecification : BaseSpecification<DbMedicalService>
{
    public MedicalServiceByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(s => s.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
