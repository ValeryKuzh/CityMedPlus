namespace Booking.Contracts.Waitlist.Responses;

/// <summary>Ответ пациенту после заявки в лист ожидания.</summary>
public record WaitlistJoinedResponse
{
    public required int Id { get; init; }
}
