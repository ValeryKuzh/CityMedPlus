namespace Booking.Contracts.Appointments;

/// <summary>Статус записи.</summary>
public enum AppointmentStatus
{
    /// <summary>Ждёт звонка менеджера.</summary>
    Pending = 0,

    /// <summary>Подтверждена.</summary>
    Confirmed = 1,

    /// <summary>Отменена.</summary>
    Cancelled = 2,
}
