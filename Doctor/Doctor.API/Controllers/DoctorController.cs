using Doctor.Contracts.DTOs.Responses.Doctor;
using Doctor.Service.Interfaces;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace Doctor.API.Controllers;

/// <summary>
/// API управления врачами.
/// </summary>
[ApiController]
[Route("api/doctors")]
[Produces("application/json")]
public class DoctorController : ControllerBase
{
    private readonly IDoctorService _doctorService;
    
    /// <summary>
    /// Создаёт контроллер врачей.
    /// </summary>
    public DoctorController(IDoctorService doctorService)
    {
        _doctorService = doctorService;
    }
    
    /// <summary>
    /// Возвращает список краткой информации о всех врачах.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<DoctorSummaryResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<DoctorSummaryResponse>>> GetSummaries(
        CancellationToken cancellationToken)
    {
        var result = await _doctorService.GetDoctorsSummariesAsync(cancellationToken);
        return Ok(result);
    }
    
    /// <summary>
    /// Получить подробную информацию о враче по его идентификатору.
    /// </summary>
    /// <param name="id">Уникальный идентификатор врача.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <returns>Детальная информация о враче, включая специальности и квалификацию.</returns>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(DoctorDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DoctorDetailsResponse>> GetById(
        int id, 
        CancellationToken cancellationToken)
    {
        // Простейшая валидация входящих параметров на уровне контроллера
        if (id <= 0)
        {
            return BadRequest(new { message = "Идентификатор врача должен быть положительным числом." });
        }
        
        try
        {
            var result = await _doctorService.GetDoctorDetailsByIdAsync(id, cancellationToken);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = $"Врач с ID {id} не найден." });
        }
    }
}