using Booking.Application.External;
using Booking.Application.Scheduling;
using Booking.Application.Waitlist.Specifications;
using Booking.Contracts.Slots.Responses;
using Booking.Contracts.Waitlist;
using Booking.Contracts.Waitlist.Responses;
using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Services;

/// <summary>Подбор свободного времени для заявок пациентов.</summary>
internal class WaitlistMatcher
{
    private readonly IRepository<DbWaitlistEntry> _entryRepository;
    private readonly ICatalogDirectory _catalog;
    private readonly IDoctorDirectory _doctors;
    private readonly SlotFinder _slotFinder;

    public WaitlistMatcher(IRepository<DbWaitlistEntry> entryRepository, ICatalogDirectory catalog, IDoctorDirectory doctors, SlotFinder slotFinder)
    {
        _entryRepository = entryRepository;
        _catalog = catalog;
        _doctors = doctors;
        _slotFinder = slotFinder;
    }

    /// <summary>Ближайшее время, подходящее заявке, в пределах её дат.</summary>
    public async Task<IReadOnlyList<SlotResponse>> FindSlotsAsync(
        DbWaitlistEntry entry,
        DateOnly from,
        DateOnly to,
        int? doctorId,
        int limit,
        CancellationToken cancellationToken)
    {
        var service = await _catalog.GetServiceAsync(entry.ServiceId, cancellationToken);
        if (service?.DurationMinutes is null || service.SpecialtyId is null)
        {
            return [];
        }

        var doctors = await _doctors.GetBySpecialtyAsync(service.SpecialtyId.Value, cancellationToken);
        if (doctorId is not null)
        {
            doctors = doctors.Where(d => d.Id == doctorId).ToList();
        }

        var slots = await _slotFinder.FindAsync(
            service.DurationMinutes.Value, doctors.Select(d => d.Id).ToList(), from, to, patientMode: true, cancellationToken);

        var names = doctors.ToDictionary(d => d.Id, d => d.FullName);
        slots = slots.Where(s => entry.PreferredTime.Fits(s.StartAt)).ToList();
        // Сначала время встык к записям (в каждом свободном окне оно есть) — так подбор для заявок тоже уплотняет расписание
        return slots.OrderByDescending(s => s.IsRecommended).ThenBy(s => s.StartAt).Take(limit).OrderBy(s => s.StartAt).Select(s => new SlotResponse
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

    /// <summary>Заявки, которым подходит время, освободившееся после отмены записи.</summary>
    public async Task<IReadOnlyList<WaitlistEntryResponse>> FindCandidatesAsync(DbAppointment freed, CancellationToken cancellationToken)
    {
        var day = DateOnly.FromDateTime(freed.StartAt);
        var entries = await _entryRepository.GetCollectionAsync(new WaitlistCandidatesSpecification(day, freed.DoctorId), cancellationToken);

        var result = new List<WaitlistEntryResponse>();
        foreach (var entry in entries)
        {
            var slots = await FindSlotsAsync(entry, day, day, freed.DoctorId, int.MaxValue, cancellationToken);
            // Сначала — ровно освободившееся время, потом ближайшее к нему
            var matching = slots
                .Where(s => s.StartAt < freed.EndAt && s.EndAt > freed.StartAt)
                .OrderBy(s => Math.Abs((s.StartAt - freed.StartAt).Ticks))
                .Take(3)
                .ToList();
            if (matching.Count > 0)
            {
                result.Add(ToResponse(entry, matching));
            }
        }

        return result;
    }

    /// <summary>Заявка в ответ API с подобранным временем.</summary>
    public static WaitlistEntryResponse ToResponse(
        DbWaitlistEntry entry,
        IReadOnlyList<SlotResponse> matches,
        WaitlistAppointmentResponse? appointment = null) => new()
    {
        Id = entry.Id,
        ServiceId = entry.ServiceId,
        ServiceTitle = entry.ServiceTitle,
        DoctorId = entry.DoctorId,
        DoctorName = entry.DoctorName,
        DateFrom = entry.DateFrom,
        DateTo = entry.DateTo,
        PreferredTime = (PreferredTime)(int)entry.PreferredTime,
        PatientName = entry.PatientName,
        PatientPhone = entry.PatientPhone,
        Comment = entry.Comment,
        Status = (WaitlistStatus)(int)entry.Status,
        CreatedAt = entry.CreatedAt,
        AppointmentId = entry.AppointmentId,
        Appointment = appointment,
        Matches = matches,
    };
}
