using Booking.Application.Appointments.Specifications;
using Booking.Application.Availability.Interfaces;
using Booking.Application.Common;
using Booking.Application.External;
using Booking.Application.Shifts.Specifications;
using Booking.Contracts.Availability;
using Booking.Contracts.Availability.Requests;
using Booking.Domain.Entities;
using Microsoft.Extensions.Options;
using Shared.Application.Exceptions;
using Shared.Persistence;

namespace Booking.Application.Availability.Services;

/// <inheritdoc />
internal class AvailabilityService : IAvailabilityService
{
    /// <summary>Не больше стольких дней за запрос: сайту хватает месяца, а запрос остаётся дешёвым.</summary>
    private const int MaxWindowDays = 31;

    /// <summary>Доля свободного времени, ниже которой день считается занятым: остаются единичные окна, которые не стоит обещать.</summary>
    private const double BusyRatio = 0.10;

    /// <summary>Доля свободного времени, ниже которой его мало: пациенту лучше оставить заявку скорее.</summary>
    private const double FewRatio = 0.40;

    private readonly IDoctorDirectory _doctors;
    private readonly IRepository<DbShift> _shiftRepository;
    private readonly IRepository<DbAppointment> _appointmentRepository;
    private readonly IClinicClock _clock;
    private readonly BookingOptions _options;

    public AvailabilityService(
        IDoctorDirectory doctors,
        IRepository<DbShift> shiftRepository,
        IRepository<DbAppointment> appointmentRepository,
        IClinicClock clock,
        IOptions<BookingOptions> options)
    {
        _doctors = doctors;
        _shiftRepository = shiftRepository;
        _appointmentRepository = appointmentRepository;
        _clock = clock;
        _options = options.Value;
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<DayAvailabilityResponse>> GetAsync(GetAvailabilityRequest request, CancellationToken cancellationToken = default)
    {
        if (request.To < request.From)
        {
            throw new ValidationException("to", "Конец периода раньше начала.");
        }

        if (request.To.DayNumber - request.From.DayNumber + 1 > MaxWindowDays)
        {
            throw new ValidationException("to", $"Период не может быть длиннее {MaxWindowDays} дней.");
        }

        if (await _doctors.GetByIdAsync(request.DoctorId, cancellationToken) is null)
        {
            throw new ValidationException("doctorId", "Специалист не найден.");
        }

        var today = _clock.Today;
        var from = request.From < today ? today : request.From;
        var horizon = today.AddDays(_options.HorizonDays);
        var to = request.To > horizon ? horizon : request.To;
        if (to < from)
        {
            return [];
        }

        var rangeStart = from.ToDateTime(TimeOnly.MinValue);
        var rangeEnd = to.AddDays(1).ToDateTime(TimeOnly.MinValue);
        int[] doctorIds = [request.DoctorId];

        var shifts = await _shiftRepository.GetCollectionAsync(
            new ShiftsForPlanningSpecification(doctorIds, rangeStart, rangeEnd), cancellationToken);
        var appointments = await _appointmentRepository.GetCollectionAsync(
            new ActiveAppointmentsSpecification(doctorIds, rangeStart, rangeEnd), cancellationToken);

        var now = _clock.Now;
        var result = new List<DayAvailabilityResponse>();
        for (var day = from; day <= to; day = day.AddDays(1))
        {
            var dayStart = day.ToDateTime(TimeOnly.MinValue);
            var dayEnd = dayStart.AddDays(1);
            var bookableFrom = day == today && now > dayStart ? now : dayStart;

            double total = 0;
            double busy = 0;
            foreach (var shift in shifts)
            {
                var start = Max(shift.StartAt, bookableFrom);
                var end = Min(shift.EndAt, dayEnd);
                if (end <= start)
                {
                    continue;
                }

                total += (end - start).TotalMinutes;
                busy += appointments
                    .Where(a => a.StartAt < end && a.EndAt > start)
                    .Sum(a => (Min(a.EndAt, end) - Max(a.StartAt, start)).TotalMinutes);
            }

            result.Add(new DayAvailabilityResponse { Date = day, Load = Classify(total, total - busy) });
        }

        return result;
    }

    private static DayLoad Classify(double total, double free)
    {
        if (total <= 0)
        {
            return DayLoad.None;
        }

        var ratio = free / total;
        if (free <= 0 || ratio <= BusyRatio)
        {
            return DayLoad.Busy;
        }

        return ratio <= FewRatio ? DayLoad.Few : DayLoad.Free;
    }

    private static DateTime Max(DateTime a, DateTime b) => a > b ? a : b;

    private static DateTime Min(DateTime a, DateTime b) => a < b ? a : b;
}
