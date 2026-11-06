using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Заявка в листе ожидания по идентификатору.</summary>
internal class WaitlistByIdSpecification : BaseSpecification<DbWaitlistEntry>
{
    public WaitlistByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(e => e.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
