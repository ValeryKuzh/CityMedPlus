using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Waitlist.Requests;

/// <summary>Заявка на запись с сайта: пожелания по датам и времени, перезвонит администратор.</summary>
public record JoinWaitlistRequest
{
    [Range(1, int.MaxValue)]
    public required int ServiceId { get; init; }

    /// <summary>Конкретный специалист; null — подойдёт любой.</summary>
    public int? DoctorId { get; init; }

    public required DateOnly DateFrom { get; init; }

    public required DateOnly DateTo { get; init; }

    [EnumDataType(typeof(PreferredTime))]
    public PreferredTime PreferredTime { get; init; }

    [Required(AllowEmptyStrings = false), StringLength(100)]
    public required string PatientName { get; init; }

    [Required(AllowEmptyStrings = false), StringLength(30)]
    public required string Phone { get; init; }

    [StringLength(500)]
    public string? Comment { get; init; }

    /// <summary>Поле-ловушка для ботов.</summary>
    [StringLength(200)]
    public string? Website { get; init; }
}
