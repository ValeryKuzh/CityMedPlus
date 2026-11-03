using Doctor.Domain.Entities;
using Shared.Persistence;

namespace Doctor.Application.Doctors.Specifications;

/// <summary>
/// Врач по идентификатору для изменения: с отслеживанием изменений и загруженными связями
/// со специальностями (чтобы EF мог вычислить, какие связи добавить, а какие удалить).
/// </summary>
internal class DoctorForUpdateSpecification : BaseSpecification<DbDoctor>
{
    public DoctorForUpdateSpecification(int id)
    {
        Filter(d => d.Id == id);
        Include(d => d.Specialties);
        AsTracking();
    }
}
