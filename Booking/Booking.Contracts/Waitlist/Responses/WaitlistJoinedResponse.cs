namespace Booking.Contracts.Waitlist.Responses;

/// <summary>Ответ пациенту после отправки заявки.</summary>
public record WaitlistJoinedResponse
{
    public required int Id { get; init; }
}
