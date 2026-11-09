using Booking.Application.Common;
using Booking.Application.Shifts.Specifications;
using Booking.Application.Appointments.Specifications;
using Booking.Domain.Entities;
using Microsoft.Extensions.Options;
using Shared.Persistence;

namespace Booking.Application.Scheduling;

/// <summary>Свободное время специалистов на услугу заданной длительности.</summary>
internal class SlotFinder
{
    /// <summary>Шаг для менеджера: он может втиснуть приём в любое свободное время.</summary>
    private const int AdminStepMinutes = 5;

    private readonly IRepository<DbShift> _shiftRepository;
    private readonly IRepository<DbAppointment> _appointmentRepository;
    private readonly IClinicClock _clock;
    private readonly BookingOptions _options;

    public SlotFinder(
        IRepository<DbShift> shiftRepository,
        IRepository<DbAppointment> appointmentRepository,
        IClinicClock clock,
        IOptions<BookingOptions> options)
    {
        _shiftRepository = shiftRepository;
        _appointmentRepository = appointmentRepository;
        _clock = clock;
        _options = options.Value;
    }

    /// <param name="durationMinutes">Длительность услуги.</param>
    /// <param name="doctorIds">Специалисты, которые оказывают услугу.</param>
    /// <param name="from">Первый день.</param>
    /// <param name="to">Последний день (включительно).</param>
    /// <param name="patientMode">
    /// true — правила для пациентов: плотная сетка, не раньше чем через MinLeadMinutes, не дальше горизонта записи.
    /// false — для менеджера: любое свободное время начиная с текущего момента.
    /// </param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <param name="excludeAppointmentId">Запись, которую переносят: её время считается свободным.</param>
    public async Task<IReadOnlyList<PlannedSlot>> FindAsync(
        int durationMinutes,
        IReadOnlyCollection<int> doctorIds,
        DateOnly from,
        DateOnly to,
        bool patientMode,
        CancellationToken cancellationToken,
        int? excludeAppointmentId = null)
    {
        var today = _clock.Today;
        if (from < today)
        {
            from = today;
        }

        if (patientMode && to > today.AddDays(_options.HorizonDays))
        {
            to = today.AddDays(_options.HorizonDays);
        }

        if (doctorIds.Count == 0 || to < from)
        {
            return [];
        }

        var rangeStart = from.ToDateTime(TimeOnly.MinValue);
        var rangeEnd = to.AddDays(1).ToDateTime(TimeOnly.MinValue);

        var shifts = await _shiftRepository.GetCollectionAsync(
            new ShiftsForPlanningSpecification(doctorIds, rangeStart, rangeEnd), cancellationToken);
        if (shifts.Count == 0)
        {
            return [];
        }

        var busy = await _appointmentRepository.GetCollectionAsync(
            new ActiveAppointmentsSpecification(doctorIds, rangeStart, rangeEnd, excludeAppointmentId), cancellationToken);

        var earliest = patientMode ? _clock.Now.AddMinutes(_options.MinLeadMinutes) : _clock.Now;
        var step = patientMode ? _options.SlotStepMinutes : AdminStepMinutes;

        var result = new List<PlannedSlot>();
        foreach (var shift in shifts)
        {
            var shiftBusy = busy
                .Where(a => a.DoctorId == shift.DoctorId && a.StartAt < shift.EndAt && a.EndAt > shift.StartAt)
                .Select(a => (a.StartAt, a.EndAt))
                .ToList();

            var starts = SlotPlanner.PlanStarts(
                shift.StartAt, shift.EndAt, shiftBusy, earliest, durationMinutes, step, _options.MinGapMinutes, dense: patientMode);

            result.AddRange(starts.Select(start => new PlannedSlot(
                shift.DoctorId, shift.Id, shift.Room.Title, shift.Room.LocationId, start.Start, start.Start.AddMinutes(durationMinutes), start.IsRecommended)));
        }

        return result.OrderBy(s => s.StartAt).ThenBy(s => s.DoctorId).ToList();
    }
}
