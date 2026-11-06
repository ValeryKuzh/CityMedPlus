const formatter = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** «45 руб.», «12,50 руб.», «от 35 руб.». Копейки показываем, только если они есть. */
export function formatPrice(price: number, isFrom = false): string {
    const value = Number.isInteger(price)
        ? formatter.format(price)
        : new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price);
    return `${isFrom ? 'от ' : ''}${value} руб.`;
}
