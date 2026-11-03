using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Specialties.Specifications;

/// <summary>Специальность по идентификатору.</summary>
internal class SpecialtyByIdSpecification : BaseSpecification<DbSpecialty>
{
    /// <param name="id">Идентификатор.</param>
    /// <param name="forUpdate">Загрузить с отслеживанием изменений.</param>
    public SpecialtyByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(s => s.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
