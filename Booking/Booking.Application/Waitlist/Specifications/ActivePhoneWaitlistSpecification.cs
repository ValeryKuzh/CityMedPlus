using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Активные заявки номера телефона.</summary>
internal class ActivePhoneWaitlistSpecification : BaseSpecification<DbWaitlistEntry>
{
    public ActivePhoneWaitlistSpecification(string phone)
    {
        Filter(e => e.PatientPhone == phone && e.Status == DbWaitlistStatus.Active);
    }
}
