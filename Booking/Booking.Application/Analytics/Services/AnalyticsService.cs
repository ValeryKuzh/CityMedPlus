using Booking.Application.Analytics.Interfaces;
using Booking.Application.Analytics.Specifications;
using Booking.Application.Common;
using Booking.Application.External;
using Booking.Contracts.Analytics.Requests;
using Booking.Contracts.Analytics.Responses;
using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Application.Exceptions;
using Shared.Persistence;

namespace Booking.Application.Analytics.Services;

/// <inheritdoc />
internal class AnalyticsService : IAnalyticsService
{
    private const int MaxRangeDays = 366;
    private const int DefaultRangeDays = 30;
    private const int TopServicesCount = 5;

    private readonly IRepository<DbWaitlistEntry> _waitlistRepository;
    private readonly IRepository<DbAppointment> _appointmentRepository;
    private readonly IRepository<DbShift> _shiftRepository;
    private readonly IClinicClock _clock;
    private readonly IDoctorDirectory _doctors;

    public AnalyticsService(
        IRepository<DbWaitlistEntry> waitlistRepository,
        IRepository<DbAppointment> appointmentRepository,
        IRepository<DbShift> shiftRepository,
        IClinicClock clock,
        IDoctorDirectory doctors)
    {
        _waitlistRepository = waitlistRepository;
        _appointmentRepository = appointmentRepository;
        _shiftRepository = shiftRepository;
        _clock = clock;
        _doctors = doctors;
    }

    /// <inheritdoc />
    public async Task<AnalyticsOverviewResponse> GetOverviewAsync(GetAnalyticsOverviewRequest request, CancellationToken cancellationToken = default)
    {
        var to = request.To ?? _clock.Today;
        var from = request.From ?? to.AddDays(1 - DefaultRangeDays);

        if (to < from)
        {
            throw new ValidationException("to", "Конец периода раньше начала.");
        }

        if (to.DayNumber - from.DayNumber + 1 > MaxRangeDays)
        {
            throw new ValidationException("to", $"Период не длиннее {MaxRangeDays} дней.");
        }

        var fromAt = from.ToDateTime(TimeOnly.MinValue);
        var toAt = to.AddDays(1).ToDateTime(TimeOnly.MinValue);
        var now = _clock.Now;

        // Границы в UTC берутся с запасом в сутки, точное попадание в день клиники проверяется ниже
        var entries = await _waitlistRepository.FindCollectionAsync(
            new AnalyticsWaitlistSpecification(DateTime.SpecifyKind(fromAt.AddDays(-1), DateTimeKind.Utc), DateTime.SpecifyKind(toAt.AddDays(1), DateTimeKind.Utc)),
            e => new { e.Status, e.CreatedAt, e.ServiceId, e.ServiceTitle },
            cancellationToken);

        var appointments = await _appointmentRepository.FindCollectionAsync(
            new AnalyticsAppointmentsSpecification(fromAt, toAt, now),
            a => new { a.Status, a.StartAt, a.DoctorId, a.DoctorName, a.ServiceId, a.ServiceTitle },
            cancellationToken);

        var shifts = await _shiftRepository.FindCollectionAsync(
            new AnalyticsShiftsSpecification(fromAt, toAt),
            s => new
            {
                s.DoctorId,
                s.StartAt,
                s.EndAt,
                BookedMinutes = s.Appointments.Where(a => a.Status != DbAppointmentStatus.Cancelled).Sum(a => a.DurationMinutes),
            },
            cancellationToken);

        var windowEntries = entries
            .Select(e => new { Entry = e, Date = DateOnly.FromDateTime(_clock.ToLocal(e.CreatedAt)) })
            .Where(x => x.Date >= from && x.Date <= to)
            .ToList();
        var openNew = entries.Where(e => e.Status == DbWaitlistStatus.New).ToList();

        var windowAppointments = appointments
            .Where(a => a.StartAt >= fromAt && a.StartAt < toAt)
            .ToList();
        var activeAppointments = windowAppointments.Where(a => a.Status != DbAppointmentStatus.Cancelled).ToList();

        var shiftMinutes = shifts.Sum(s => (int)(s.EndAt - s.StartAt).TotalMinutes);
        var bookedMinutes = shifts.Sum(s => s.BookedMinutes);

        var requestsByDay = windowEntries.GroupBy(x => x.Date).ToDictionary(g => g.Key, g => g.Count());
        var appointmentsByDay = activeAppointments.GroupBy(a => DateOnly.FromDateTime(a.StartAt)).ToDictionary(g => g.Key, g => g.Count());
        var byDay = Enumerable.Range(0, to.DayNumber - from.DayNumber + 1)
            .Select(offset => from.AddDays(offset))
            .Select(date => new AnalyticsDayPoint
            {
                Date = date,
                Requests = requestsByDay.GetValueOrDefault(date),
                Appointments = appointmentsByDay.GetValueOrDefault(date),
            })
            .ToList();

        var doctorIds = shifts.Select(s => s.DoctorId).Union(windowAppointments.Select(a => a.DoctorId)).ToList();
        var knownNames = windowAppointments
            .OrderByDescending(a => a.StartAt)
            .GroupBy(a => a.DoctorId)
            .ToDictionary(g => g.Key, g => g.First().DoctorName);
        var missingIds = doctorIds.Where(id => !knownNames.ContainsKey(id)).ToList();
        if (missingIds.Count > 0)
        {
            var older = await _appointmentRepository.FindCollectionAsync(
                new AnalyticsDoctorNamesSpecification(missingIds),
                a => new { a.DoctorId, a.DoctorName },
                cancellationToken);
            foreach (var row in older)
            {
                knownNames.TryAdd(row.DoctorId, row.DoctorName);
            }

            foreach (var id in missingIds.Where(id => !knownNames.ContainsKey(id)))
            {
                if (await _doctors.GetByIdAsync(id, cancellationToken) is { } doctor)
                {
                    knownNames[id] = doctor.FullName;
                }
            }
        }

        var byDoctor = doctorIds
            .Select(id => new AnalyticsDoctorRow
            {
                DoctorId = id,
                DoctorName = knownNames.GetValueOrDefault(id) ?? $"Специалист #{id}",
                Appointments = activeAppointments.Count(a => a.DoctorId == id),
                ShiftMinutes = shifts.Where(s => s.DoctorId == id).Sum(s => (int)(s.EndAt - s.StartAt).TotalMinutes),
                BookedMinutes = shifts.Where(s => s.DoctorId == id).Sum(s => s.BookedMinutes),
            })
            .OrderByDescending(d => d.BookedMinutes)
            .ThenByDescending(d => d.Appointments)
            .ThenBy(d => d.DoctorId)
            .ToList();

        var requestsByService = windowEntries.GroupBy(x => x.Entry.ServiceId).ToDictionary(g => g.Key, g => g.ToList());
        var appointmentsByService = activeAppointments.GroupBy(a => a.ServiceId).ToDictionary(g => g.Key, g => g.ToList());
        var topServices = requestsByService.Keys.Union(appointmentsByService.Keys)
            .Select(id =>
            {
                var requestRows = requestsByService.GetValueOrDefault(id) ?? [];
                var appointmentRows = appointmentsByService.GetValueOrDefault(id) ?? [];
                var title = appointmentRows.OrderByDescending(a => a.StartAt).Select(a => a.ServiceTitle).FirstOrDefault()
                            ?? requestRows.OrderByDescending(x => x.Entry.CreatedAt).Select(x => x.Entry.ServiceTitle).First();
                return new AnalyticsServiceRow
                {
                    ServiceId = id,
                    ServiceTitle = title,
                    Requests = requestRows.Count,
                    Appointments = appointmentRows.Count,
                };
            })
            .OrderByDescending(s => s.Requests + s.Appointments)
            .ThenBy(s => s.ServiceTitle, StringComparer.CurrentCultureIgnoreCase)
            .Take(TopServicesCount)
            .ToList();

        return new AnalyticsOverviewResponse
        {
            From = from,
            To = to,
            Requests = new AnalyticsRequestsSummary
            {
                Received = windowEntries.Count,
                WaitingCallback = openNew.Count,
                InReserve = entries.Count(e => e.Status == DbWaitlistStatus.Reserve),
                Booked = windowEntries.Count(x => x.Entry.Status == DbWaitlistStatus.Booked),
                Closed = windowEntries.Count(x => x.Entry.Status == DbWaitlistStatus.Cancelled),
                OldestWaitingHours = openNew.Count == 0
                    ? null
                    : Math.Max(0, (int)(_clock.UtcNow - openNew.Min(e => e.CreatedAt)).TotalHours),
            },
            Appointments = new AnalyticsAppointmentsSummary
            {
                Total = windowAppointments.Count,
                Confirmed = windowAppointments.Count(a => a.Status == DbAppointmentStatus.Confirmed),
                Pending = windowAppointments.Count(a => a.Status == DbAppointmentStatus.Pending),
                Cancelled = windowAppointments.Count(a => a.Status == DbAppointmentStatus.Cancelled),
                Upcoming = appointments.Count(a => a.Status != DbAppointmentStatus.Cancelled && a.StartAt >= now),
            },
            Load = new AnalyticsLoadSummary
            {
                ShiftMinutes = shiftMinutes,
                BookedMinutes = bookedMinutes,
                Percent = shiftMinutes == 0 ? 0 : (int)Math.Round(bookedMinutes * 100.0 / shiftMinutes, MidpointRounding.AwayFromZero),
            },
            ByDay = byDay,
            ByDoctor = byDoctor,
            TopServices = topServices,
        };
    }
}
