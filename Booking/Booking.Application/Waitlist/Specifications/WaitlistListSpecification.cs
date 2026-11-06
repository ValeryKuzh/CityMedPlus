using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Лист ожидания: сначала давние заявки.</summary>
internal class WaitlistListSpecification : BaseSpecification<DbWaitlistEntry>
{
    private const int MaxRows = 500;

    public WaitlistListSpecification(DbWaitlistStatus? status)
    {
        if (status is not null)
        {
            Filter(e => e.Status == status);
        }

        ApplyOrderBy(q => q.OrderBy(e => e.CreatedAt));
        ApplyPaging(0, MaxRows);
    }
}
