using Booking.Contracts.Appointments;

namespace Booking.Contracts.Waitlist.Responses;

/// <summary>Приём, на который записана заявка.</summary>
public record WaitlistAppointmentResponse
{
    public required int Id { get; init; }

    public required DateTime StartAt { get; init; }

    public required DateTime EndAt { get; init; }

    public required int DoctorId { get; init; }

    public required string DoctorName { get; init; }

    /// <summary>Кабинет (пусто, если смена удалена).</summary>
    public string? RoomTitle { get; init; }

    public string? LocationId { get; init; }

    /// <summary>Статус записи, в том числе отменена ли она после записи по заявке.</summary>
    public required AppointmentStatus Status { get; init; }
}
