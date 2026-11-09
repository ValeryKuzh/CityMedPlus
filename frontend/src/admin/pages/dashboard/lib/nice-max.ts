/** Верх оси графика: ближайшее «круглое» число (1, 2, 5, 10, 20, 50...) не меньше значения. */
export function niceMax(value: number): number {
    if (value <= 1) return 1;
    const power = 10 ** Math.floor(Math.log10(value));
    const step = [1, 2, 5, 10].find((multiplier) => value <= multiplier * power) ?? 10;
    return step * power;
}
