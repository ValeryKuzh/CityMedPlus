namespace Identity.Application.Common.Abstractions;

/// <summary>Выпущенный access-токен.</summary>
/// <param name="Token">Строка JWT.</param>
/// <param name="ExpiresAtUtc">Момент истечения.</param>
public record AccessToken(string Token, DateTimeOffset ExpiresAtUtc);
