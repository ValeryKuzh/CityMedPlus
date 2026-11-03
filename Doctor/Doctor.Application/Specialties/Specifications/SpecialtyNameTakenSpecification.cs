using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Specialties.Specifications;

/// <summary>Специальность с таким же названием (без учёта регистра), кроме указанной.</summary>
internal class SpecialtyNameTakenSpecification : BaseSpecification<DbSpecialty>
{
    public SpecialtyNameTakenSpecification(string name, int? exceptId = null)
    {
        var normalized = name.Trim().ToLower();
        Filter(s => s.Title.ToLower() == normalized);
        if (exceptId is { } id)
        {
            Filter(s => s.Id != id);
        }
    }
}
