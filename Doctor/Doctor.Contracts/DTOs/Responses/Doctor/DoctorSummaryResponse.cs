using System.Text.Json.Serialization;

namespace Doctor.Contracts.DTOs.Responses.Doctor;

public record DoctorSummaryResponse
{
    [JsonPropertyName("id")]
    public int Id { get; set; }
    
    [JsonPropertyName("surname")]
    public string Surname { get; set; }
    
    [JsonPropertyName("name")]
    public string Name { get; set; }
    
    [JsonPropertyName("patronymic")]
    public string Patronymic { get; set; }
    
    [JsonPropertyName("position")]
    public string Position { get; set; }
}