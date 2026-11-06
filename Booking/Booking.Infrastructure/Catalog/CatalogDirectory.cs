using System.Net.Http.Json;
using Booking.Application.External;
using Microsoft.Extensions.Caching.Memory;

namespace Booking.Infrastructure.Catalog;

/// <summary>
/// Услуги из публичного прайс-листа Catalog API. Прайс кешируется на минуту:
/// подбор времени дёргает его на каждый запрос, а меняется он редко.
/// </summary>
internal class CatalogDirectory : ICatalogDirectory
{
    private const string CacheKey = "booking:catalog:price-list";
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(1);

    private readonly HttpClient _httpClient;
    private readonly IMemoryCache _cache;

    public CatalogDirectory(HttpClient httpClient, IMemoryCache cache)
    {
        _httpClient = httpClient;
        _cache = cache;
    }

    /// <inheritdoc />
    public async Task<BookableService?> GetServiceAsync(int serviceId, CancellationToken cancellationToken = default)
    {
        var groups = await _cache.GetOrCreateAsync(CacheKey, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheDuration;
            return await _httpClient.GetFromJsonAsync<List<CatalogPriceGroupDto>>("api/price-list", cancellationToken) ?? [];
        }) ?? [];

        foreach (var group in groups)
        {
            var service = group.Services.FirstOrDefault(s => s.Id == serviceId);
            if (service is not null)
            {
                return new BookableService(service.Id, service.Title, service.DurationMinutes, service.IsOnlineBookable, group.SpecialtyId);
            }
        }

        return null;
    }
}
