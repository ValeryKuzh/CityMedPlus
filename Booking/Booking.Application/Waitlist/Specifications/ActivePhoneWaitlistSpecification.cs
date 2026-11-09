using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Открытые заявки номера телефона: новые и в брони.</summary>
internal class ActivePhoneWaitlistSpecification : BaseSpecification<DbWaitlistEntry>
{
    public ActivePhoneWaitlistSpecification(string phone)
    {
        Filter(e => e.PatientPhone == phone && (e.Status == DbWaitlistStatus.New || e.Status == DbWaitlistStatus.Reserve));
    }
}
