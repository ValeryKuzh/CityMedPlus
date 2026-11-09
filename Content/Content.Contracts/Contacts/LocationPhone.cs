using System.Text.Json.Serialization;

namespace Content.Contracts.Contacts;

/// <summary>Телефон помещения.</summary>
public record LocationPhone
{
    /// <summary>Номер в том виде, как он показывается на сайте, не длиннее 40 символов.</summary>
    public string Number { get; init; } = "";

    public PhoneKind Kind { get; init; }

    /// <summary>Мессенджеры по этому номеру; не передаётся, если их нет.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<Messenger>? Messengers { get; init; }
}
