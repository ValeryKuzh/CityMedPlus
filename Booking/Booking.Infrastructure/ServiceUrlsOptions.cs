namespace Booking.Infrastructure;

/// <summary>Адреса других микросервисов (секция "Services").</summary>
public class ServiceUrlsOptions
{
    public const string SectionName = "Services";

    /// <summary>Catalog API, например http://catalog-api:8080/.</summary>
    public string CatalogUrl { get; set; } = "";

    /// <summary>Doctor API, например http://doctor-api:8080/.</summary>
    public string DoctorUrl { get; set; } = "";
}
