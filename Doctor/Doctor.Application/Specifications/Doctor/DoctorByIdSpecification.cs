using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Service.Specifications.Doctor;

public class DoctorByIdSpecification : BaseSpecification<DbDoctor>
{
    public DoctorByIdSpecification(int id)
    {
        Filter(d => d.Id == id);
    }
}