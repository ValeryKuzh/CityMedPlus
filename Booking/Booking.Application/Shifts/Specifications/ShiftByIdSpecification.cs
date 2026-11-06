using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Shifts.Specifications;

/// <summary>Смена по идентификатору.</summary>
internal class ShiftByIdSpecification : BaseSpecification<DbShift>
{
    public ShiftByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(s => s.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
