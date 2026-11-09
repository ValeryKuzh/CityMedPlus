using System.Linq.Expressions;
using Booking.Application.Appointments.Interfaces;
using Booking.Application.Appointments.Specifications;
using Booking.Application.Common;
using Booking.Application.External;
using Booking.Application.Scheduling;
using Booking.Application.Waitlist.Services;
using Booking.Application.Waitlist.Specifications;
using Booking.Contracts.Appointments;
using Booking.Contracts.Appointments.Requests;
using Booking.Contracts.Appointments.Responses;
using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Extensions.Strings;
using Shared.Persistence;

namespace Booking.Application.Appointments.Services;

/// <inheritdoc />
internal class AppointmentService : IAppointmentService
{
    private const int MaxRangeDays = 93;

    private static readonly Expression<Func<DbAppointment, AppointmentResponse>> ToResponse = a => new AppointmentResponse
    {
        Id = a.Id,
        DoctorId = a.DoctorId,
        DoctorName = a.DoctorName,
        ServiceId = a.ServiceId,
        ServiceTitle = a.ServiceTitle,
        DurationMinutes = a.DurationMinutes,
        StartAt = a.StartAt,
        EndAt = a.EndAt,
        RoomTitle = a.Shift != null ? a.Shift.Room.Title : null,
        LocationId = a.Shift != null ? a.Shift.Room.LocationId : null,
        PatientName = a.PatientName,
        PatientPhone = a.PatientPhone,
        Comment = a.Comment,
        Status = (AppointmentStatus)(int)a.Status,
        Source = (AppointmentSource)(int)a.Source,
        CreatedAt = a.CreatedAt,
        ConfirmedAt = a.ConfirmedAt,
        CancelledAt = a.CancelledAt,
        CancelReason = a.CancelReason,
    };

    private readonly IRepository<DbAppointment> _appointmentRepository;
    private readonly IRepository<DbWaitlistEntry> _entryRepository;
    private readonly ICatalogDirectory _catalog;
    private readonly IDoctorDirectory _doctors;
    private readonly SlotFinder _slotFinder;
    private readonly WaitlistMatcher _waitlistMatcher;
    private readonly IClinicClock _clock;

    public AppointmentService(
        IRepository<DbAppointment> appointmentRepository,
        IRepository<DbWaitlistEntry> entryRepository,
        ICatalogDirectory catalog,
        IDoctorDirectory doctors,
        SlotFinder slotFinder,
        WaitlistMatcher waitlistMatcher,
        IClinicClock clock)
    {
        _appointmentRepository = appointmentRepository;
        _entryRepository = entryRepository;
        _catalog = catalog;
        _doctors = doctors;
        _slotFinder = slotFinder;
        _waitlistMatcher = waitlistMatcher;
        _clock = clock;
    }

    /// <inheritdoc />
    public async Task<AppointmentResponse> CreateByAdminAsync(AdminAppointmentRequest request, CancellationToken cancellationToken = default)
    {
        var phone = PhoneNumber.Normalize(request.Phone) ?? throw new ValidationException("phone", PhoneNumber.InvalidMessage);
        var name = Guard.NotBlank(request.PatientName, "patientName");
        var service = await RequireServiceAsync(request.ServiceId, cancellationToken);
        var doctor = await RequireDoctorAsync(service, request.DoctorId, cancellationToken);
        var slot = await RequireSlotAsync(service, doctor.Id, request.StartAt, patientMode: false, cancellationToken);

        var appointment = NewAppointment(service, doctor, slot, name, phone, request.Comment, DbAppointmentSource.Admin, request.Confirmed);
        await _appointmentRepository.AddAsync(appointment, cancellationToken);
        await _appointmentRepository.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(appointment.Id, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<AppointmentResponse> UpdateAsync(int id, UpdateAppointmentRequest request, CancellationToken cancellationToken = default)
    {
        var appointment = await _appointmentRepository.GetAsync(new AppointmentByIdSpecification(id, forUpdate: true), cancellationToken)
                          ?? throw NotFoundException.For("запись", id);

        if (appointment.Status == DbAppointmentStatus.Cancelled)
        {
            throw new ConflictException("Запись отменена — изменить её нельзя.");
        }

        var phone = PhoneNumber.Normalize(request.Phone) ?? throw new ValidationException("phone", PhoneNumber.InvalidMessage);
        var name = Guard.NotBlank(request.PatientName, "patientName");

        if (request.DoctorId != appointment.DoctorId || request.StartAt != appointment.StartAt)
        {
            var service = await RequireServiceAsync(appointment.ServiceId, cancellationToken);
            var doctor = await RequireDoctorAsync(service, request.DoctorId, cancellationToken);
            var day = DateOnly.FromDateTime(request.StartAt);
            var slots = await _slotFinder.FindAsync(
                appointment.DurationMinutes, [doctor.Id], day, day, patientMode: false, cancellationToken, excludeAppointmentId: id);
            var slot = slots.FirstOrDefault(s => s.StartAt == request.StartAt)
                       ?? throw new ConflictException(request.StartAt < _clock.Now
                           ? "Нельзя перенести запись на время, которое уже прошло."
                           : "В это время у специалиста нет смены или оно занято. Выберите свободное время.");

            appointment.ShiftId = slot.ShiftId;
            appointment.DoctorId = doctor.Id;
            appointment.DoctorName = doctor.FullName;
            appointment.StartAt = slot.StartAt;
            appointment.EndAt = slot.EndAt;
        }

        appointment.PatientName = name;
        appointment.PatientPhone = phone;
        appointment.Comment = request.Comment.TrimToNull();
        await _appointmentRepository.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(id, cancellationToken);
    }

    /// <inheritdoc />
    public Task<IReadOnlyList<AppointmentResponse>> GetAllAsync(GetAppointmentsRequest filter, CancellationToken cancellationToken = default)
    {
        var from = filter.From ?? _clock.Today;
        var to = filter.To ?? from.AddDays(30);
        if (to < from)
        {
            throw new ValidationException("to", "Конец периода раньше начала.");
        }

        if (to.DayNumber - from.DayNumber > MaxRangeDays)
        {
            throw new ValidationException("to", $"Период не длиннее {MaxRangeDays} дней.");
        }

        var phoneDigits = string.IsNullOrWhiteSpace(filter.Phone) ? null : PhoneNumber.DigitsOnly(filter.Phone);

        return _appointmentRepository.FindCollectionAsync(
            new AppointmentsListSpecification(
                from.ToDateTime(TimeOnly.MinValue),
                to.AddDays(1).ToDateTime(TimeOnly.MinValue),
                filter.Status is null ? null : (DbAppointmentStatus)(int)filter.Status,
                filter.DoctorId,
                phoneDigits),
            ToResponse,
            cancellationToken);
    }

    /// <inheritdoc />
    public async Task<AppointmentResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await _appointmentRepository.FindAsync(new AppointmentByIdSpecification(id), ToResponse, cancellationToken)
        ?? throw NotFoundException.For("запись", id);

    /// <inheritdoc />
    public async Task<AppointmentResponse> ConfirmAsync(int id, CancellationToken cancellationToken = default)
    {
        var appointment = await _appointmentRepository.GetAsync(new AppointmentByIdSpecification(id, forUpdate: true), cancellationToken)
                          ?? throw NotFoundException.For("запись", id);

        if (appointment.Status == DbAppointmentStatus.Cancelled)
        {
            throw new ConflictException("Запись отменена — подтвердить её нельзя.");
        }

        if (appointment.Status == DbAppointmentStatus.Pending)
        {
            appointment.Status = DbAppointmentStatus.Confirmed;
            appointment.ConfirmedAt = _clock.UtcNow;
            await _appointmentRepository.SaveChangesAsync(cancellationToken);
        }

        return await GetByIdAsync(id, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<CancelAppointmentResponse> CancelAsync(int id, CancelAppointmentRequest request, CancellationToken cancellationToken = default)
    {
        var appointment = await _appointmentRepository.GetAsync(new AppointmentByIdSpecification(id, forUpdate: true), cancellationToken)
                          ?? throw NotFoundException.For("запись", id);

        if (appointment.Status != DbAppointmentStatus.Cancelled)
        {
            appointment.Status = DbAppointmentStatus.Cancelled;
            appointment.CancelledAt = _clock.UtcNow;
            appointment.CancelReason = request.Reason.TrimToNull();
            await _appointmentRepository.SaveChangesAsync(cancellationToken);
        }

        // Время освободилось — какие заявки на него подходят
        var matches = appointment.EndAt > _clock.Now
            ? await _waitlistMatcher.FindCandidatesAsync(appointment, cancellationToken)
            : [];

        return new CancelAppointmentResponse
        {
            Appointment = await GetByIdAsync(id, cancellationToken),
            WaitlistMatches = matches,
        };
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var appointment = await _appointmentRepository.GetAsync(new AppointmentByIdSpecification(id, forUpdate: true), cancellationToken)
                          ?? throw NotFoundException.For("запись", id);

        if (appointment.Status != DbAppointmentStatus.Cancelled)
        {
            throw new ConflictException("Удалить можно только отменённую запись.");
        }

        // Контекст один на запрос: сброс ссылок в заявках и удаление записи уходят одним SaveChanges
        var entries = await _entryRepository.GetCollectionAsync(new AppointmentWaitlistSpecification(id), cancellationToken);
        foreach (var entry in entries)
        {
            entry.AppointmentId = null;
        }

        _appointmentRepository.Remove(appointment);
        await _appointmentRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<BookableService> RequireServiceAsync(int serviceId, CancellationToken cancellationToken)
    {
        var service = await _catalog.GetServiceAsync(serviceId, cancellationToken)
                      ?? throw new ValidationException("serviceId", "Услуга не найдена.");

        if (service.DurationMinutes is null)
        {
            throw new ValidationException("serviceId", "У услуги не указана длительность — записаться на неё нельзя.");
        }

        return service;
    }

    private async Task<DoctorInfo> RequireDoctorAsync(BookableService service, int doctorId, CancellationToken cancellationToken)
    {
        if (service.SpecialtyId is null)
        {
            throw new ValidationException("doctorId", "Специалист не оказывает эту услугу.");
        }

        var doctors = await _doctors.GetBySpecialtyAsync(service.SpecialtyId.Value, cancellationToken);
        return doctors.FirstOrDefault(d => d.Id == doctorId)
               ?? throw new ValidationException("doctorId", "Специалист не оказывает эту услугу.");
    }

    private async Task<PlannedSlot> RequireSlotAsync(BookableService service, int doctorId, DateTime startAt, bool patientMode, CancellationToken cancellationToken)
    {
        var day = DateOnly.FromDateTime(startAt);
        var slots = await _slotFinder.FindAsync(service.DurationMinutes!.Value, [doctorId], day, day, patientMode, cancellationToken);
        return slots.FirstOrDefault(s => s.StartAt == startAt)
               ?? throw new ConflictException("Это время уже недоступно — выберите другое.");
    }

    private DbAppointment NewAppointment(
        BookableService service,
        DoctorInfo doctor,
        PlannedSlot slot,
        string name,
        string phone,
        string? comment,
        DbAppointmentSource source,
        bool confirmed)
    {
        var now = _clock.UtcNow;
        return new DbAppointment
        {
            ShiftId = slot.ShiftId,
            DoctorId = doctor.Id,
            DoctorName = doctor.FullName,
            ServiceId = service.Id,
            ServiceTitle = service.Title,
            DurationMinutes = service.DurationMinutes!.Value,
            StartAt = slot.StartAt,
            EndAt = slot.EndAt,
            PatientName = name,
            PatientPhone = phone,
            Comment = comment.TrimToNull(),
            Status = confirmed ? DbAppointmentStatus.Confirmed : DbAppointmentStatus.Pending,
            Source = source,
            CreatedAt = now,
            ConfirmedAt = confirmed ? now : null,
        };
    }
}
