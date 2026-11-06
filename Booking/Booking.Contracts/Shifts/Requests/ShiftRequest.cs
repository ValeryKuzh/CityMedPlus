using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Shifts.Requests;

/// <summary>Создание и изменение смены.</summary>
public record ShiftRequest
{
    /// <summary>Специалист в Doctor API.</summary>
    [Range(1, int.MaxValue)]
    public required int DoctorId { get; init; }

    /// <summary>Кабинет; не указан — закреплённый за специалистом.</summary>
    [Range(1, int.MaxValue)]
    public int? RoomId { get; init; }

    public required DateOnly Date { get; init; }

    public required TimeOnly StartTime { get; init; }

    public required TimeOnly EndTime { get; init; }

    /// <summary>Только при создании: повторить ту же смену ещё на столько недель вперёд.</summary>
    [Range(0, 12)]
    public int RepeatWeeks { get; init; }
}
