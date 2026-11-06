namespace Booking.Infrastructure.Catalog;

/// <summary>Раздел прайс-листа Catalog API (только нужные поля).</summary>
internal class CatalogPriceGroupDto
{
    public int DirectionId { get; set; }

    public int? SpecialtyId { get; set; }

    public List<CatalogServiceDto> Services { get; set; } = [];
}
