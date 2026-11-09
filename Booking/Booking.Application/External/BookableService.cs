namespace Booking.Application.External;

/// <summary>Услуга из Catalog API — то, что нужно для записи.</summary>
/// <param name="Id">Идентификатор услуги.</param>
/// <param name="Title">Название.</param>
/// <param name="DurationMinutes">Длительность — длина слота; null — на услугу нельзя записаться.</param>
/// <param name="IsOnlineBookable">Можно ли заказать услугу через заявку на сайте.</param>
/// <param name="SpecialtyId">Специальность врачей направления: кто может оказывать услугу.</param>
public record BookableService(int Id, string Title, int? DurationMinutes, bool IsOnlineBookable, int? SpecialtyId);
