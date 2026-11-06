using Booking.Application.Common;
using Booking.Application.External;
using Booking.Application.Scheduling;
using Booking.Application.Slots.Interfaces;
using Booking.Contracts.Slots.Requests;
using Booking.Contracts.Slots.Responses;
using Microsoft.Extensions.Options;
using Shared.Application.Exceptions;

namespace Booking.Application.Slots.Services;

/// <inheritdoc />
internal class SlotService : ISlotService
{
    private readonly ICatalogDirectory _catalog;
    private readonly IDoctorDirectory _doctors;
    private readonly SlotFinder _slotFinder;
    private readonly IClinicClock _clock;
    private readonly BookingOptions _options;

    public SlotService(ICatalogDirectory catalog, IDoctorDirectory doctors, SlotFinder slotFinder, IClinicClock clock, IOptions<BookingOptions> options)
    {
        _catalog = catalog;
        _doctors = doctors;
        _slotFinder = slotFinder;
        _clock = clock;
        _options = options.Value;
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<SlotResponse>> GetAvailableAsync(GetSlotsRequest request, CancellationToken cancellationToken = default)
    {
        var service = await _catalog.GetServiceAsync(request.ServiceId, cancellationToken);
        if (service is null || !service.IsOnlineBookable || service.DurationMinutes is null)
        {
            throw new ValidationException("serviceId", "На эту услугу нет онлайн-записи.");
        }

        if (service.SpecialtyId is null)
        {
            return [];
        }

        var doctors = await _doctors.GetBySpecialtyAsync(service.SpecialtyId.Value, cancellationToken);
        if (request.DoctorId is not null)
        {
            doctors = doctors.Where(d => d.Id == request.DoctorId).ToList();
            if (doctors.Count == 0)
            {
                throw new ValidationException("doctorId", "Специалист не оказывает эту услугу.");
            }
        }

        var today = _clock.Today;
        var slots = await _slotFinder.FindAsync(
            service.DurationMinutes.Value,
            doctors.Select(d => d.Id).ToList(),
            request.From ?? today,
            request.To ?? today.AddDays(_options.HorizonDays),
            patientMode: true,
            cancellationToken);

        var names = doctors.ToDictionary(d => d.Id, d => d.FullName);
        return slots.Select(s => new SlotResponse
        {
            DoctorId = s.DoctorId,
            DoctorName = names[s.DoctorId],
            StartAt = s.StartAt,
            EndAt = s.EndAt,
            RoomTitle = s.RoomTitle,
            LocationId = s.LocationId,
            IsRecommended = s.IsRecommended,
        }).ToList();
    }
}
