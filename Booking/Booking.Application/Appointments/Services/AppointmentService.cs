using System.Linq.Expressions;
using Booking.Application.Appointments.Interfaces;
using Booking.Application.Appointments.Specifications;
using Booking.Application.Common;
using Booking.Application.External;
using Booking.Application.Scheduling;
using Booking.Application.Waitlist.Services;
using Booking.Contracts.Appointments;
using Booking.Contracts.Appointments.Requests;
using Booking.Contracts.Appointments.Responses;
using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Microsoft.Extensions.Options;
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
    private readonly ICatalogDirectory _catalog;
    private readonly IDoctorDirectory _doctors;
    private readonly SlotFinder _slotFinder;
    private readonly WaitlistMatcher _waitlistMatcher;
    private readonly IClinicClock _clock;
    private readonly BookingOptions _options;

    public AppointmentService(
        IRepository<DbAppointment> appointmentRepository,
        ICatalogDirectory catalog,
        IDoctorDirectory doctors,
        SlotFinder slotFinder,
        WaitlistMatcher waitlistMatcher,
        IClinicClock clock,
        IOptions<BookingOptions> options)
    {
        _appointmentRepository = appointmentRepository;
        _catalog = catalog;
        _doctors = doctors;
        _slotFinder = slotFinder;
        _waitlistMatcher = waitlistMatcher;
        _clock = clock;
        _options = options.Value;
    }

    /// <inheritdoc />
    public async Task<BookingConfirmationResponse> BookAsync(BookAppointmentRequest request, string? clientIp, CancellationToken cancellationToken = default)
    {
        // Человек скрытое поле не видит и не заполняет
        if (!string.IsNullOrEmpty(request.Website))
        {
            throw new ValidationException("website", "Запрос отклонён.");
        }

        var phone = PhoneNumber.Normalize(request.Phone) ?? throw new ValidationException("phone", PhoneNumber.InvalidMessage);
        var name = Guard.NotBlank(request.PatientName, "patientName");
        var service = await RequireServiceAsync(request.ServiceId, requireOnline: true, cancellationToken);
        var doctor = await RequireDoctorAsync(service, request.DoctorId, cancellationToken);
        var slot = await RequireSlotAsync(service, doctor.Id, request.StartAt, patientMode: true, cancellationToken);

        await EnsureWithinLimitsAsync(phone, doctor.Id, slot, clientIp, cancellationToken);

        var appointment = NewAppointment(service, doctor, slot, name, phone, request.Comment, DbAppointmentSource.Online, confirmed: false);
        appointment.ClientIp = clientIp;
        await _appointmentRepository.AddAsync(appointment, cancellationToken);
        await _appointmentRepository.SaveChangesAsync(cancellationToken);

        return new BookingConfirmationResponse
        {
            Id = appointment.Id,
            ServiceTitle = appointment.ServiceTitle,
            DoctorName = appointment.DoctorName,
            StartAt = appointment.StartAt,
            EndAt = appointment.EndAt,
            RoomTitle = slot.RoomTitle,
            LocationId = slot.LocationId,
        };
    }

    /// <inheritdoc />
    public async Task<AppointmentResponse> CreateByAdminAsync(AdminAppointmentRequest request, CancellationToken cancellationToken = default)
    {
        var phone = PhoneNumber.Normalize(request.Phone) ?? throw new ValidationException("phone", PhoneNumber.InvalidMessage);
        var name = Guard.NotBlank(request.PatientName, "patientName");
        var service = await RequireServiceAsync(request.ServiceId, requireOnline: false, cancellationToken);
        var doctor = await RequireDoctorAsync(service, request.DoctorId, cancellationToken);
        var slot = await RequireSlotAsync(service, doctor.Id, request.StartAt, patientMode: false, cancellationToken);

        var appointment = NewAppointment(service, doctor, slot, name, phone, request.Comment, DbAppointmentSource.Admin, request.Confirmed);
        await _appointmentRepository.AddAsync(appointment, cancellationToken);
        await _appointmentRepository.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(appointment.Id, cancellationToken);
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

        // Время освободилось — кто из листа ожидания на него подходит
        var matches = appointment.EndAt > _clock.Now
            ? await _waitlistMatcher.FindCandidatesAsync(appointment, cancellationToken)
            : [];

        return new CancelAppointmentResponse
        {
            Appointment = await GetByIdAsync(id, cancellationToken),
            WaitlistMatches = matches,
        };
    }

    private async Task<BookableService> RequireServiceAsync(int serviceId, bool requireOnline, CancellationToken cancellationToken)
    {
        var service = await _catalog.GetServiceAsync(serviceId, cancellationToken)
                      ?? throw new ValidationException("serviceId", "Услуга не найдена.");

        if (service.DurationMinutes is null)
        {
            throw new ValidationException("serviceId", "У услуги не указана длительность — записаться на неё нельзя.");
        }

        if (requireOnline && !service.IsOnlineBookable)
        {
            throw new ValidationException("serviceId", "На эту услугу нет онлайн-записи — позвоните нам.");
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

    private async Task EnsureWithinLimitsAsync(string phone, int doctorId, PlannedSlot slot, string? clientIp, CancellationToken cancellationToken)
    {
        var active = await _appointmentRepository.GetCollectionAsync(
            new ActivePhoneAppointmentsSpecification(phone, _clock.Now), cancellationToken);

        if (active.Count >= _options.MaxActiveAppointmentsPerPhone)
        {
            throw new ValidationException("phone", $"На этот номер уже есть активные записи ({active.Count}). Чтобы записаться ещё, позвоните нам.");
        }

        if (active.Any(a => a.DoctorId == doctorId && a.StartAt.Date == slot.StartAt.Date))
        {
            throw new ValidationException("phone", "На этот номер уже есть запись к этому специалисту в этот день.");
        }

        if (active.Any(a => a.StartAt < slot.EndAt && a.EndAt > slot.StartAt))
        {
            throw new ValidationException("startAt", "На это время у вас уже есть другая запись.");
        }

        if (clientIp is null)
        {
            return;
        }

        var recent = await _appointmentRepository.FindCollectionAsync(
            new RecentIpBookingsSpecification(clientIp, _clock.UtcNow.AddDays(-1)), a => a.Id, cancellationToken);
        if (recent.Count >= _options.MaxBookingsPerIpPerDay)
        {
            throw new ConflictException("С этого устройства сегодня оформлено слишком много записей. Позвоните нам — запишем по телефону.");
        }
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
