namespace Booking.Contracts.References;

/// <summary>Что в записи на приём держится за услугу, которую собираются удалить из Catalog API.</summary>
public class ServiceReferencesResponse
{
    /// <summary>Открытые заявки (новые и в брони) на услугу.</summary>
    public int OpenRequests { get; set; }

    /// <summary>Не отменённые записи на услугу на время позже текущего момента — с ними удалить нельзя.</summary>
    public int FutureAppointments { get; set; }

    /// <summary>Остальные записи на услугу: прошедшие и отменённые, они хранят название услуги.</summary>
    public int HistoryAppointments { get; set; }
}
