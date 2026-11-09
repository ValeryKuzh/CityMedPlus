using Content.Contracts.Pages;
using Shared.Application.Exceptions;

namespace Content.Application.Pages.Interfaces;

/// <summary>
/// Редактируемые информационные страницы сайта: «О центре» и «ДМС».
/// </summary>
public interface IPagesService
{
    /// <summary>Текущая страница «О центре»; пока её не сохраняли — текст по умолчанию.</summary>
    Task<AboutPage> GetAboutAsync(CancellationToken cancellationToken = default);

    /// <summary>Страница «ДМС»; пока её не сохраняли — текст по умолчанию.</summary>
    Task<InsurancePage> GetInsuranceAsync(CancellationToken cancellationToken = default);

    /// <summary>Проверяет, нормализует и сохраняет страницу «О центре».</summary>
    /// <exception cref="ValidationException">Данные не прошли проверку.</exception>
    Task<AboutPage> SaveAboutAsync(AboutPage request, CancellationToken cancellationToken = default);

    /// <summary>Проверяет, нормализует и сохраняет страницу «ДМС».</summary>
    /// <exception cref="ValidationException">Данные не прошли проверку.</exception>
    Task<InsurancePage> SaveInsuranceAsync(InsurancePage request, CancellationToken cancellationToken = default);
}
