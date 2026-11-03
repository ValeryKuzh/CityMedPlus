using Identity.Contracts.Users.Requests;
using Identity.Contracts.Users.Responses;
using Shared.Application.Exceptions;

namespace Identity.Application.Users.Interfaces;

/// <summary>
/// Управление учётными записями сотрудников (выполняет администратор).
/// </summary>
/// <remarks>
/// В системе всегда остаётся хотя бы один активный администратор: снять роль с последнего
/// администратора или отключить его нельзя. Свою роль и активность администратор тоже менять не может.
/// </remarks>
public interface IUserService
{
    /// <summary>Все сотрудники: сначала активные, затем по ФИО.</summary>
    Task<IReadOnlyList<UserResponse>> GetAllAsync(CancellationToken cancellationToken = default);

    /// <summary>Сотрудник по идентификатору.</summary>
    /// <exception cref="NotFoundException">Пользователь не найден.</exception>
    Task<UserResponse> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);

    /// <summary>Создаёт учётную запись и возвращает её идентификатор.</summary>
    /// <exception cref="ConflictException">Email уже занят.</exception>
    /// <exception cref="ValidationException">Пароль не соответствует требованиям.</exception>
    Task<Guid> CreateAsync(CreateUserRequest request, CancellationToken cancellationToken = default);

    /// <summary>Изменяет учётную запись. При смене роли или отключении все сессии пользователя завершаются.</summary>
    /// <param name="id">Кого изменяем.</param>
    /// <param name="request">Новые данные.</param>
    /// <param name="currentUserId">Кто изменяет (администратор из токена).</param>
    /// <param name="cancellationToken">Токен отмены.</param>
    /// <exception cref="NotFoundException">Пользователь не найден.</exception>
    /// <exception cref="ConflictException">Email занят или нарушено правило про администраторов.</exception>
    Task UpdateAsync(Guid id, UpdateUserRequest request, Guid currentUserId, CancellationToken cancellationToken = default);

    /// <summary>Устанавливает новый пароль, снимает блокировку входа и завершает все сессии пользователя.</summary>
    /// <exception cref="NotFoundException">Пользователь не найден.</exception>
    /// <exception cref="ValidationException">Пароль не соответствует требованиям.</exception>
    Task ResetPasswordAsync(Guid id, ResetPasswordRequest request, CancellationToken cancellationToken = default);

    /// <summary>Снимает блокировку входа после неудачных попыток.</summary>
    /// <exception cref="NotFoundException">Пользователь не найден.</exception>
    Task UnlockAsync(Guid id, CancellationToken cancellationToken = default);

    /// <summary>Отключает учётную запись (данные сохраняются) и завершает все сессии. Повторный вызов не ошибка.</summary>
    /// <exception cref="NotFoundException">Пользователь не найден.</exception>
    /// <exception cref="ConflictException">Нарушено правило про администраторов.</exception>
    Task DeactivateAsync(Guid id, Guid currentUserId, CancellationToken cancellationToken = default);
}
