using System.Text.Json.Serialization;
using Doctor.Contracts.DTOs.Responses.Specialty;

namespace Doctor.Contracts.DTOs.Responses.Doctor;

public record DoctorDetailsResponse : DoctorSummaryResponse
{
    [JsonPropertyName("qualification")]
    public string Qualification { get; set; } = null!;
    
    [JsonPropertyName("experience-years")]
    public int ExperienceYears { get; set; }
    
    [JsonPropertyName("description")]
    public string Description { get; set; } = null!; 
    
    [JsonPropertyName("specialties")]
    public IReadOnlyList<SpecialtyResponse> Specialties { get; set; } = Array.Empty<SpecialtyResponse>();
}