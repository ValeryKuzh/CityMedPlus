using System.ComponentModel;

namespace Doctor.Domain.Enums;

public enum DbQualification
{
    [Description("")]
    None,
    [Description("Врач высшей категории")]
    Highest,
    [Description("Врач первой категории")]
    First,
    [Description("Врач второй категории")]
    Second
}