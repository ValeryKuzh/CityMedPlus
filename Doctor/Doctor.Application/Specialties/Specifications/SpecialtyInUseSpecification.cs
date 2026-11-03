using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Specialties.Specifications;

/// <summary>Специальность назначена хотя бы одному врачу.</summary>
internal class SpecialtyInUseSpecification : BaseSpecification<DbSpecialty>
{
    public SpecialtyInUseSpecification(int id)
    {
        Filter(s => s.Id == id && s.Doctors.Any());
    }
}
