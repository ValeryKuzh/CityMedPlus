using System.ComponentModel;

namespace Doctor.Domain.Enums;

public enum DbQualification
{
    [Description("")]
    None,
    [Description("Высшая категория")]
    Highest,
    [Description("Первая категория")]
    First,
    [Description("Вторая категория")]
    Second
}