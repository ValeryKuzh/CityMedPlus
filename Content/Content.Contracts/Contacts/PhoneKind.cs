using System.Text.Json.Serialization;

namespace Content.Contracts.Contacts;

/// <summary>Тип телефона.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<PhoneKind>))]
public enum PhoneKind
{
    /// <summary>Городской.</summary>
    [JsonStringEnumMemberName("city")]
    City,

    /// <summary>Мобильный.</summary>
    [JsonStringEnumMemberName("mobile")]
    Mobile,
}
