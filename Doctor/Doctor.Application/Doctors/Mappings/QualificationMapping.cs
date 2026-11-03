using Doctor.Contracts.Doctors;
using Doctor.Domain.Enums;

namespace Doctor.Application.Doctors.Mappings;

/// <summary>
/// Преобразование между enum контракта (<see cref="Qualification"/>) и доменным (<see cref="DbQualification"/>).
/// Явный switch вместо приведения через int: при добавлении значения компилятор
/// предупредит о неполном switch, а не тихо отдаст неверную категорию.
/// </summary>
internal static class QualificationMapping
{
    public static Qualification ToContract(DbQualification value) => value switch
    {
        DbQualification.None => Qualification.None,
        DbQualification.Highest => Qualification.Highest,
        DbQualification.First => Qualification.First,
        DbQualification.Second => Qualification.Second,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null),
    };

    public static DbQualification ToDomain(Qualification value) => value switch
    {
        Qualification.None => DbQualification.None,
        Qualification.Highest => DbQualification.Highest,
        Qualification.First => DbQualification.First,
        Qualification.Second => DbQualification.Second,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null),
    };
}
