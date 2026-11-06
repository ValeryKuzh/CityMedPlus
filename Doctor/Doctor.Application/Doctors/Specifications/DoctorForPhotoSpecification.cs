using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Doctors.Specifications;

/// <summary>
/// Врач для смены фото: только сама запись, без связей, с отслеживанием изменений.
/// </summary>
internal class DoctorForPhotoSpecification : BaseSpecification<DbDoctor>
{
    public DoctorForPhotoSpecification(int id)
    {
        Filter(d => d.Id == id);
        AsTracking();
    }
}
