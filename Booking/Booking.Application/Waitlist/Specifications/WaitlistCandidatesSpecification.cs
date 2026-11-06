using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Активные заявки, которым подходит день и специалист (или любой специалист).</summary>
internal class WaitlistCandidatesSpecification : BaseSpecification<DbWaitlistEntry>
{
    public WaitlistCandidatesSpecification(DateOnly date, int doctorId)
    {
        Filter(e => e.Status == DbWaitlistStatus.Active
                    && e.DateFrom <= date
                    && e.DateTo >= date
                    && (e.DoctorId == null || e.DoctorId == doctorId));
        ApplyOrderBy(q => q.OrderBy(e => e.CreatedAt));
    }
}
