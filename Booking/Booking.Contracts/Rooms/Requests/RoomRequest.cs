using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Rooms.Requests;

/// <summary>Создание и изменение кабинета.</summary>
public record RoomRequest
{
    /// <summary>Помещение центра, например "room-53".</summary>
    [Required(AllowEmptyStrings = false), StringLength(50)]
    public required string LocationId { get; init; }

    /// <summary>Название, например «Кабинет 3».</summary>
    [Required(AllowEmptyStrings = false), StringLength(100)]
    public required string Title { get; init; }

    public bool IsActive { get; init; } = true;
}
