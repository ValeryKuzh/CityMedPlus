using System.Text.Json.Serialization;

namespace Content.Contracts.Contacts;

/// <summary>Мессенджер, доступный по номеру телефона.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<Messenger>))]
public enum Messenger
{
    [JsonStringEnumMemberName("viber")]
    Viber,

    [JsonStringEnumMemberName("telegram")]
    Telegram,

    [JsonStringEnumMemberName("whatsapp")]
    Whatsapp,
}
