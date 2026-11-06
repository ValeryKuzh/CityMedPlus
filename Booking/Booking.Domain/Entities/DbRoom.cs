namespace Booking.Domain.Entities;

/// <summary>
/// Кабинет, в котором специалист ведёт приём. Кабинет — часть смены:
/// в одном кабинете одновременно может работать только один специалист.
/// </summary>
public class DbRoom
{
    public int Id { get; set; }

    /// <summary>Помещение центра — id из конфига сайта, например "room-53".</summary>
    public string LocationId { get; set; } = null!;

    /// <summary>Название, например «Кабинет 3».</summary>
    public string Title { get; set; } = null!;

    /// <summary>false — кабинет не предлагается при составлении расписания.</summary>
    public bool IsActive { get; set; }

    public ICollection<DbShift> Shifts { get; set; } = new List<DbShift>();

    /// <summary>Специалисты, за которыми кабинет закреплён.</summary>
    public ICollection<DbDoctorRoom> Doctors { get; set; } = new List<DbDoctorRoom>();
}
