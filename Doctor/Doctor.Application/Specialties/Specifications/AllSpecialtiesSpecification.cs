using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Specialties.Specifications;

/// <summary>Все специальности по алфавиту.</summary>
internal class AllSpecialtiesSpecification : BaseSpecification<DbSpecialty>
{
    public AllSpecialtiesSpecification()
    {
        ApplyOrderBy(q => q.OrderBy(s => s.Title));
    }
}
