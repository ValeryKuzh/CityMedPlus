using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Rooms.Requests;

/// <summary>Закрепление кабинета за специалистом.</summary>
public record DoctorRoomRequest
{
    [Range(1, int.MaxValue)]
    public required int RoomId { get; init; }

    /// <summary>true — перенести в новый кабинет и будущие смены специалиста (кроме тех, где новый кабинет занят).</summary>
    public bool MoveFutureShifts { get; init; }
}
