namespace Content.Contracts.Contacts;

/// <summary>Координаты клиники на карте.</summary>
public record Coordinates
{
    /// <summary>Широта, от -90 до 90.</summary>
    public double Lat { get; init; }

    /// <summary>Долгота, от -180 до 180.</summary>
    public double Lon { get; init; }
}
