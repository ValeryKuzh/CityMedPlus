using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Availability.Requests;

/// <summary>Загрузка специалиста по дням.</summary>
public record GetAvailabilityRequest
{
    /// <summary>Специалист.</summary>
    [Range(1, int.MaxValue)]
    public required int DoctorId { get; init; }

    /// <summary>Первый день; более ранний заменяется сегодняшним.</summary>
    public required DateOnly From { get; init; }

    /// <summary>Последний день (включительно): не раньше первого, окно не больше 31 дня.</summary>
    public required DateOnly To { get; init; }
}
