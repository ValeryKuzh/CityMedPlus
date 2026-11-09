const clinicFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Minsk', dateStyle: 'short', timeStyle: 'medium' });

/** Время клиники без пояснений: «2026-11-09T14:30:00». Значение с Z или смещением пересчитывается, остальное берётся как есть. */
export function toClinicLocal(value: string): string {
    if (/(Z|[+-]\d{2}:?\d{2})$/.test(value)) {
        return clinicFormat.format(new Date(value)).replace(' ', 'T');
    }
    return value.slice(0, 19);
}
