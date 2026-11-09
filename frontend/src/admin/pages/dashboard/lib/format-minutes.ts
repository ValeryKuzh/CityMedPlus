/** «12 ч 30 мин», «5 ч», «45 мин». */
export function formatMinutes(total: number): string {
    const hours = Math.floor(total / 60);
    const minutes = Math.round(total % 60);
    if (hours === 0) return `${minutes} мин`;
    return minutes === 0 ? `${hours} ч` : `${hours} ч ${minutes} мин`;
}
