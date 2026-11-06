namespace Booking.Contracts.Waitlist.Requests;

/// <summary>Фильтр листа ожидания.</summary>
public record GetWaitlistRequest
{
    /// <summary>По умолчанию — только активные заявки.</summary>
    public WaitlistStatus? Status { get; init; } = WaitlistStatus.Active;
}
