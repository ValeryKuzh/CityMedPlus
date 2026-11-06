using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Waitlist.Requests;

/// <summary>Записать пациента из листа ожидания на найденное время.</summary>
public record BookFromWaitlistRequest
{
    [Range(1, int.MaxValue)]
    public required int DoctorId { get; init; }

    public required DateTime StartAt { get; init; }
}
