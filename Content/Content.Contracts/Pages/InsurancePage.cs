namespace Content.Contracts.Pages;

/// <summary>Страница «ДМС»: текст, список страховых компаний и подсказка, как уточнить условия.</summary>
public record InsurancePage
{
    /// <summary>Заголовок страницы, до 120 символов.</summary>
    public string Title { get; init; } = "";

    /// <summary>Вводный абзац под заголовком, до 600 символов.</summary>
    public string Intro { get; init; } = "";

    /// <summary>Текст страницы: абзацы, подзаголовки «## », списки «- ». HTML не поддерживается. До 20 000 символов.</summary>
    public string Body { get; init; } = "";

    /// <summary>Страховые компании-партнёры, не больше 50. Пусто, пока список не заполнен.</summary>
    public IReadOnlyList<Insurer> Insurers { get; init; } = [];

    /// <summary>Подсказка, как уточнить условия по телефону, до 500 символов.</summary>
    public string ContactNote { get; init; } = "";
}
