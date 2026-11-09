namespace Booking.Contracts.Waitlist.Requests;

/// <summary>Фильтр заявок.</summary>
public record GetWaitlistRequest
{
    /// <summary>По умолчанию — только новые заявки.</summary>
    public WaitlistStatus? Status { get; init; } = WaitlistStatus.New;
}
