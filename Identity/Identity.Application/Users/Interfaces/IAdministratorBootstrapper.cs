namespace Identity.Application.Users.Interfaces;

/// <summary>
/// Создание первого администратора при пустой БД — иначе войти в систему было бы некому.
/// </summary>
public interface IAdministratorBootstrapper
{
    /// <summary>
    /// Создаёт администратора, если в системе ещё нет ни одного пользователя.
    /// </summary>
    /// <returns><c>true</c>, если администратор создан; <c>false</c>, если пользователи уже есть.</returns>
    Task<bool> EnsureAdministratorAsync(
        string email,
        string password,
        string fullName,
        CancellationToken cancellationToken = default);
}
