namespace Booking.Domain.Entities;

/// <summary>
/// Закреплённый кабинет специалиста: в нём он ведёт приём по умолчанию.
/// Новые смены ставятся в этот кабинет, если в запросе другой не указан.
/// </summary>
public class DbDoctorRoom
{
    /// <summary>Специалист в Doctor API — у каждого не больше одного закреплённого кабинета.</summary>
    public int DoctorId { get; set; }

    public int RoomId { get; set; }

    public DbRoom Room { get; set; } = null!;
}
