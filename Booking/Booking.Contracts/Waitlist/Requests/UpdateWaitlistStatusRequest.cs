namespace Booking.Contracts.Waitlist.Requests;

/// <summary>Смена статуса заявки (закрыть без записи или вернуть в работу).</summary>
public record UpdateWaitlistStatusRequest
{
    public required WaitlistStatus Status { get; init; }
}
