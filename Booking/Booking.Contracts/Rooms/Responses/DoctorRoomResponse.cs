namespace Booking.Contracts.Rooms.Responses;

/// <summary>Закреплённый кабинет специалиста.</summary>
public record DoctorRoomResponse
{
    public required int DoctorId { get; init; }

    public required int RoomId { get; init; }

    public required string RoomTitle { get; init; }

    /// <summary>Помещение центра, например "room-53".</summary>
    public required string LocationId { get; init; }

    /// <summary>false — кабинет выключен: новые смены в него не поставить.</summary>
    public required bool RoomIsActive { get; init; }
}
