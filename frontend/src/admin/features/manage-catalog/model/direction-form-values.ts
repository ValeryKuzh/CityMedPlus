/** Значения формы направления (числа — строками, как в полях ввода). */
export interface IDirectionFormValues {
    title: string;
    slug: string;
    description: string;
    sortOrder: string;
    isActive: boolean;
}

export type DirectionFormErrors = Partial<Record<keyof IDirectionFormValues, string>>;
