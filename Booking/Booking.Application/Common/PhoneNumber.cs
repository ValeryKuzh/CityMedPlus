namespace Booking.Application.Common;

/// <summary>
/// Белорусские номера телефонов. Номер приводится к одному виду, чтобы «+375 29 …»
/// и «8 029 …» считались одним человеком при подсчёте лимитов.
/// </summary>
public static class PhoneNumber
{
    public const string InvalidMessage = "Укажите белорусский номер, например +375 29 123-45-67.";

    private static readonly string[] MobileCodes = ["25", "29", "33", "44"];

    /// <summary>Возвращает номер в виде +375XXXXXXXXX или null, если это не белорусский номер.</summary>
    public static string? Normalize(string? input)
    {
        if (string.IsNullOrWhiteSpace(input))
        {
            return null;
        }

        var digits = DigitsOnly(input);
        string national;
        if (digits.Length == 12 && digits.StartsWith("375", StringComparison.Ordinal))
        {
            national = digits[3..];
        }
        else if (digits.Length == 11 && digits.StartsWith("80", StringComparison.Ordinal))
        {
            national = digits[2..];
        }
        else if (digits.Length == 9)
        {
            national = digits;
        }
        else
        {
            return null;
        }

        // Мобильные коды операторов или городской номер (код города начинается с 1 или 2)
        var isMobile = MobileCodes.Any(code => national.StartsWith(code, StringComparison.Ordinal));
        var isLandline = national[0] is '1' or '2';
        return isMobile || isLandline ? "+375" + national : null;
    }

    /// <summary>Только цифры — для поиска по части номера.</summary>
    public static string DigitsOnly(string input) => new(input.Where(char.IsDigit).ToArray());
}
