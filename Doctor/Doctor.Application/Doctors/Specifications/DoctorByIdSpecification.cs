using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Doctors.Specifications;

/// <summary>Врач по идентификатору (только чтение).</summary>
internal class DoctorByIdSpecification : BaseSpecification<DbDoctor>
{
    public DoctorByIdSpecification(int id)
    {
        Filter(d => d.Id == id);
    }
}
