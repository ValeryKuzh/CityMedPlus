using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Waitlist.Requests;

/// <summary>Смена статуса заявки (закрыть без записи или вернуть в работу).</summary>
public record UpdateWaitlistStatusRequest
{
    [EnumDataType(typeof(WaitlistStatus))]
    public required WaitlistStatus Status { get; init; }
}
