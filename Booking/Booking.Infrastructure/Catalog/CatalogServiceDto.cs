namespace Booking.Infrastructure.Catalog;

/// <summary>Услуга из прайс-листа Catalog API (только нужные поля).</summary>
internal class CatalogServiceDto
{
    public int Id { get; set; }

    public string Title { get; set; } = "";

    public int? DurationMinutes { get; set; }

    public bool IsOnlineBookable { get; set; }
}
