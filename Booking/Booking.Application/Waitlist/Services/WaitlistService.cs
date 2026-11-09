using System.Linq.Expressions;
using Booking.Application.Appointments.Interfaces;
using Booking.Application.Appointments.Specifications;
using Booking.Application.Common;
using Booking.Application.External;
using Booking.Application.Waitlist.Interfaces;
using Booking.Application.Waitlist.Specifications;
using Booking.Contracts.Appointments;
using Booking.Contracts.Appointments.Requests;
using Booking.Contracts.Appointments.Responses;
using Booking.Contracts.Waitlist;
using Booking.Contracts.Waitlist.Requests;
using Booking.Contracts.Waitlist.Responses;
using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Microsoft.Extensions.Options;
using Shared.Application.Exceptions;
using Shared.Application.Validation;
using Shared.Extensions.Strings;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Services;

/// <inheritdoc />
internal class WaitlistService : IWaitlistService
{
    private const int MatchesPerEntry = 3;

    private static readonly Expression<Func<DbAppointment, WaitlistAppointmentResponse>> ToAppointmentResponse = a => new WaitlistAppointmentResponse
    {
        Id = a.Id,
        StartAt = a.StartAt,
        EndAt = a.EndAt,
        DoctorId = a.DoctorId,
        DoctorName = a.DoctorName,
        RoomTitle = a.Shift != null ? a.Shift.Room.Title : null,
        LocationId = a.Shift != null ? a.Shift.Room.LocationId : null,
        Status = (AppointmentStatus)(int)a.Status,
    };

    private readonly IRepository<DbWaitlistEntry> _entryRepository;
    private readonly IRepository<DbAppointment> _appointmentRepository;
    private readonly ICatalogDirectory _catalog;
    private readonly IDoctorDirectory _doctors;
    private readonly WaitlistMatcher _matcher;
    private readonly IAppointmentService _appointmentService;
    private readonly IClinicClock _clock;
    private readonly BookingOptions _options;

    public WaitlistService(
        IRepository<DbWaitlistEntry> entryRepository,
        IRepository<DbAppointment> appointmentRepository,
        ICatalogDirectory catalog,
        IDoctorDirectory doctors,
        WaitlistMatcher matcher,
        IAppointmentService appointmentService,
        IClinicClock clock,
        IOptions<BookingOptions> options)
    {
        _entryRepository = entryRepository;
        _appointmentRepository = appointmentRepository;
        _catalog = catalog;
        _doctors = doctors;
        _matcher = matcher;
        _appointmentService = appointmentService;
        _clock = clock;
        _options = options.Value;
    }

    /// <inheritdoc />
    public async Task<WaitlistJoinedResponse> JoinAsync(JoinWaitlistRequest request, string? clientIp, CancellationToken cancellationToken = default)
    {
        if (!string.IsNullOrEmpty(request.Website))
        {
            throw new ValidationException("website", "Запрос отклонён.");
        }

        var phone = PhoneNumber.Normalize(request.Phone) ?? throw new ValidationException("phone", PhoneNumber.InvalidMessage);
        var name = Guard.NotBlank(request.PatientName, "patientName");

        var service = await _catalog.GetServiceAsync(request.ServiceId, cancellationToken);
        if (service is null || !service.IsOnlineBookable || service.SpecialtyId is null)
        {
            throw new ValidationException("serviceId", "На эту услугу нет записи через сайт — позвоните нам.");
        }

        string? doctorName = null;
        if (request.DoctorId is not null)
        {
            var doctors = await _doctors.GetBySpecialtyAsync(service.SpecialtyId.Value, cancellationToken);
            doctorName = doctors.FirstOrDefault(d => d.Id == request.DoctorId)?.FullName
                         ?? throw new ValidationException("doctorId", "Специалист не оказывает эту услугу.");
        }

        var today = _clock.Today;
        if (request.DateFrom < today)
        {
            throw new ValidationException("dateFrom", "Выберите дату не раньше сегодняшней.");
        }

        if (request.DateTo < request.DateFrom)
        {
            throw new ValidationException("dateTo", "Конец периода раньше начала.");
        }

        if (request.DateTo > today.AddDays(_options.WaitlistMaxDays))
        {
            throw new ValidationException("dateTo", $"Заявку можно оставить не дальше чем на {_options.WaitlistMaxDays} дней вперёд.");
        }

        var active = await _entryRepository.GetCollectionAsync(new ActivePhoneWaitlistSpecification(phone), cancellationToken);
        if (active.Any(e => e.ServiceId == request.ServiceId && e.DoctorId == request.DoctorId))
        {
            throw new ValidationException("phone", "По этой услуге заявка с этого номера уже принята — мы перезвоним.");
        }

        if (active.Count >= _options.MaxWaitlistEntriesPerPhone)
        {
            throw new ValidationException("phone", $"На этот номер уже есть открытые заявки ({active.Count}). Позвоните нам, если нужно больше.");
        }

        var entry = new DbWaitlistEntry
        {
            ServiceId = service.Id,
            ServiceTitle = service.Title,
            DoctorId = request.DoctorId,
            DoctorName = doctorName,
            DateFrom = request.DateFrom,
            DateTo = request.DateTo,
            PreferredTime = (DbPreferredTime)(int)request.PreferredTime,
            PatientName = name,
            PatientPhone = phone,
            Comment = request.Comment.TrimToNull(),
            Status = DbWaitlistStatus.New,
            ClientIp = clientIp,
            CreatedAt = _clock.UtcNow,
        };
        await _entryRepository.AddAsync(entry, cancellationToken);
        await _entryRepository.SaveChangesAsync(cancellationToken);

        return new WaitlistJoinedResponse { Id = entry.Id };
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<WaitlistEntryResponse>> GetAllAsync(GetWaitlistRequest filter, CancellationToken cancellationToken = default)
    {
        var entries = await _entryRepository.GetCollectionAsync(
            new WaitlistListSpecification(filter.Status is null ? null : (DbWaitlistStatus)(int)filter.Status), cancellationToken);

        var appointmentIds = entries
            .Where(e => e.Status == DbWaitlistStatus.Booked && e.AppointmentId is not null)
            .Select(e => e.AppointmentId!.Value)
            .Distinct()
            .ToList();
        var appointments = appointmentIds.Count == 0
            ? []
            : (await _appointmentRepository.FindCollectionAsync(
                new AppointmentsByIdsSpecification(appointmentIds), ToAppointmentResponse, cancellationToken)).ToDictionary(a => a.Id);

        var result = new List<WaitlistEntryResponse>(entries.Count);
        foreach (var entry in entries)
        {
            var matches = entry.Status is DbWaitlistStatus.New or DbWaitlistStatus.Reserve
                ? await _matcher.FindSlotsAsync(entry, entry.DateFrom, entry.DateTo, entry.DoctorId, MatchesPerEntry, cancellationToken)
                : [];
            var appointment = entry.Status == DbWaitlistStatus.Booked && entry.AppointmentId is { } appointmentId && appointments.TryGetValue(appointmentId, out var found) ? found : null;
            result.Add(WaitlistMatcher.ToResponse(entry, matches, appointment));
        }

        return result;
    }

    /// <inheritdoc />
    public async Task<AppointmentResponse> BookAsync(int id, BookFromWaitlistRequest request, CancellationToken cancellationToken = default)
    {
        var entry = await _entryRepository.GetAsync(new WaitlistByIdSpecification(id, forUpdate: true), cancellationToken)
                    ?? throw NotFoundException.For("заявка", id);

        if (entry.Status is not (DbWaitlistStatus.New or DbWaitlistStatus.Reserve))
        {
            throw new ConflictException("Заявка уже закрыта.");
        }

        // Контекст базы один на запрос: SaveChanges внутри CreateByAdminAsync сохранит запись и закрытие заявки вместе,
        // поэтому повторная попытка после сбоя не создаст вторую запись.
        entry.Status = DbWaitlistStatus.Booked;
        var appointment = await _appointmentService.CreateByAdminAsync(new AdminAppointmentRequest
        {
            ServiceId = entry.ServiceId,
            DoctorId = request.DoctorId,
            StartAt = request.StartAt,
            PatientName = entry.PatientName,
            Phone = entry.PatientPhone,
            Comment = entry.Comment,
            Confirmed = true,
        }, cancellationToken);

        entry.AppointmentId = appointment.Id;
        await _entryRepository.SaveChangesAsync(cancellationToken);

        return appointment;
    }

    /// <inheritdoc />
    public async Task UpdateStatusAsync(int id, UpdateWaitlistStatusRequest request, CancellationToken cancellationToken = default)
    {
        var entry = await _entryRepository.GetAsync(new WaitlistByIdSpecification(id, forUpdate: true), cancellationToken)
                    ?? throw NotFoundException.For("заявка", id);

        var status = (DbWaitlistStatus)(int)request.Status;
        if (status == DbWaitlistStatus.Booked)
        {
            throw new ValidationException("status", "Статус «записан» ставится только при записи на приём.");
        }

        if (entry.Status == DbWaitlistStatus.Booked)
        {
            throw new ConflictException("Пациент уже записан, заявку нельзя изменить.");
        }

        entry.Status = status;
        await _entryRepository.SaveChangesAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var entry = await _entryRepository.GetAsync(new WaitlistByIdSpecification(id, forUpdate: true), cancellationToken)
                    ?? throw NotFoundException.For("заявка", id);

        if (entry.Status is DbWaitlistStatus.New or DbWaitlistStatus.Reserve)
        {
            throw new ConflictException("Сначала закройте заявку.");
        }

        _entryRepository.Remove(entry);
        await _entryRepository.SaveChangesAsync(cancellationToken);
    }
}
