using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Specialties.Specifications;

/// <summary>Специальности с указанными идентификаторами.</summary>
internal class SpecialtiesByIdsSpecification : BaseSpecification<DbSpecialty>
{
    public SpecialtiesByIdsSpecification(IReadOnlyCollection<int> ids)
    {
        Filter(s => ids.Contains(s.Id));
    }
}
