using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Analytics.Specifications;

/// <summary>Записи указанных специалистов, свежие первыми: из них берётся сохранённое ФИО.</summary>
internal class AnalyticsDoctorNamesSpecification : BaseSpecification<DbAppointment>
{
    public AnalyticsDoctorNamesSpecification(IReadOnlyCollection<int> doctorIds)
    {
        Filter(a => doctorIds.Contains(a.DoctorId));
        ApplyOrderBy(q => q.OrderByDescending(a => a.Id));
    }
}
