namespace Booking.Contracts.Rooms.Responses;

/// <summary>Кабинет.</summary>
public record RoomResponse
{
    public required int Id { get; init; }

    public required string LocationId { get; init; }

    public required string Title { get; init; }

    public required bool IsActive { get; init; }
}
