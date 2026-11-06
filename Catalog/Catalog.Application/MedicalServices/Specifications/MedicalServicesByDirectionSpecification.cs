using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.MedicalServices.Specifications;

internal class MedicalServicesByDirectionSpecification : BaseSpecification<DbMedicalService>
{
    public MedicalServicesByDirectionSpecification(int directionId)
    {
        Filter(s => s.DirectionId == directionId);
    }
}
