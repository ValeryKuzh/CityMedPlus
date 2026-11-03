using System.ComponentModel.DataAnnotations;

namespace Identity.Contracts.Auth.Requests;

/// <summary>Refresh-токен для обновления сессии или выхода.</summary>
public record RefreshTokenRequest
{
    /// <summary>Refresh-токен из ответа на вход или предыдущее обновление.</summary>
    [Required(AllowEmptyStrings = false), StringLength(200)]
    public required string RefreshToken { get; init; }
}
