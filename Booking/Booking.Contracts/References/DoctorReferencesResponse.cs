namespace Booking.Contracts.References;

/// <summary>Что в записи на приём держится за специалиста, которого собираются удалить из Doctor API.</summary>
public class DoctorReferencesResponse
{
    /// <summary>Все смены специалиста, прошедшие и будущие.</summary>
    public int Shifts { get; set; }

    /// <summary>Смены, которые ещё не начались.</summary>
    public int FutureShifts { get; set; }

    /// <summary>Не отменённые записи к нему на время позже текущего момента — с ними удалить нельзя.</summary>
    public int ActiveFutureAppointments { get; set; }

    /// <summary>Открытые заявки (новые и в брони), выбравшие этого специалиста.</summary>
    public int OpenRequests { get; set; }

    /// <summary>Закреплённый за ним кабинет; null — кабинет не закреплён.</summary>
    public string? RoomTitle { get; set; }
}
