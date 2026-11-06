namespace Booking.Domain.Entities;

/// <summary>
/// Смена специалиста: когда и в каком кабинете он принимает. Время — местное время клиники.
/// </summary>
public class DbShift
{
    public int Id { get; set; }

    /// <summary>Специалист в Doctor API (без внешнего ключа — другая БД).</summary>
    public int DoctorId { get; set; }

    public int RoomId { get; set; }

    public DbRoom Room { get; set; } = null!;

    public DateTime StartAt { get; set; }

    public DateTime EndAt { get; set; }

    public ICollection<DbAppointment> Appointments { get; set; } = new List<DbAppointment>();
}
