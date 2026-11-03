using System.Text.Json.Serialization;

namespace Doctor.Contracts.DTOs.Responses.Specialty;

public record SpecialtyResponse
{
    [JsonPropertyName("id")]
    public int Id { get; set; }
    
    [JsonPropertyName("name")]
    public string Name { get; set; } = null!;
}