using Doctor.Contracts.Doctors.Requests;
using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Doctors.Specifications;

/// <summary>Каталог врачей с фильтрами, отсортированный по ФИО.</summary>
internal class DoctorsCatalogSpecification : BaseSpecification<DbDoctor>
{
    public DoctorsCatalogSpecification(GetDoctorsRequest filter)
    {
        if (!filter.IncludeInactive)
        {
            Filter(d => d.IsActive);
        }

        if (filter.SpecialtyId is { } specialtyId)
        {
            Filter(d => d.Specialties.Any(s => s.SpecialtyId == specialtyId));
        }

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            // ToLower + Contains транслируется в SQL: lower(column) LIKE '%term%'
            var term = filter.Search.Trim().ToLower();
            Filter(d =>
                d.Surname.ToLower().Contains(term) ||
                d.Name.ToLower().Contains(term) ||
                (d.Patronymic != null && d.Patronymic.ToLower().Contains(term)) ||
                d.Position.ToLower().Contains(term));
        }

        ApplyOrderBy(q => q
            .OrderBy(d => d.Surname)
            .ThenBy(d => d.Name)
            .ThenBy(d => d.Patronymic)
            .ThenBy(d => d.Id));
    }
}
