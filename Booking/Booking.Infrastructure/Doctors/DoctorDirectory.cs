using System.Net;
using System.Net.Http.Json;
using Booking.Application.External;
using Microsoft.Extensions.Caching.Memory;

namespace Booking.Infrastructure.Doctors;

/// <summary>Специалисты из Doctor API; списки по специальности кешируются на минуту.</summary>
internal class DoctorDirectory : IDoctorDirectory
{
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(1);

    private readonly HttpClient _httpClient;
    private readonly IMemoryCache _cache;

    public DoctorDirectory(HttpClient httpClient, IMemoryCache cache)
    {
        _httpClient = httpClient;
        _cache = cache;
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<DoctorInfo>> GetBySpecialtyAsync(int specialtyId, CancellationToken cancellationToken = default) =>
        await _cache.GetOrCreateAsync($"booking:doctors:specialty:{specialtyId}", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheDuration;
            var doctors = await _httpClient.GetFromJsonAsync<List<DoctorDto>>($"api/doctors?specialtyId={specialtyId}", cancellationToken) ?? [];
            return (IReadOnlyList<DoctorInfo>)doctors.Select(d => new DoctorInfo(d.Id, d.FullName)).ToList();
        }) ?? [];

    /// <inheritdoc />
    public async Task<DoctorInfo?> GetByIdAsync(int doctorId, CancellationToken cancellationToken = default)
    {
        using var response = await _httpClient.GetAsync($"api/doctors/{doctorId}", cancellationToken);
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.EnsureSuccessStatusCode();
        var doctor = await response.Content.ReadFromJsonAsync<DoctorDto>(cancellationToken);
        return doctor is null ? null : new DoctorInfo(doctor.Id, doctor.FullName);
    }
}
