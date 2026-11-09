namespace Content.Contracts.Pages;

/// <summary>Страница «О центре»: заголовок, вводный абзац и текст.</summary>
public record AboutPage
{
    /// <summary>Заголовок страницы, до 120 символов.</summary>
    public string Title { get; init; } = "";

    /// <summary>Вводный абзац под заголовком, до 600 символов.</summary>
    public string Intro { get; init; } = "";

    /// <summary>Текст страницы: абзацы, подзаголовки «## », списки «- ». HTML не поддерживается. До 20 000 символов.</summary>
    public string Body { get; init; } = "";
}
