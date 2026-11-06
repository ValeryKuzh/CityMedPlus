namespace Booking.Application.External;

/// <summary>Услуги из Catalog API (видимые на сайте).</summary>
public interface ICatalogDirectory
{
    /// <summary>Услуга по идентификатору; null — нет такой видимой услуги.</summary>
    Task<BookableService?> GetServiceAsync(int serviceId, CancellationToken cancellationToken = default);
}
