/** Ключи ошибок и id полей формы контактов: по ним проверка находит поле, а форма подсвечивает его. */
export const contactKeys = {
    landmark: (index: number) => `landmark-${index}`,
    location: (locationId: string, field: string) => `loc-${locationId}-${field}`,
    phone: (locationId: string, index: number) => `loc-${locationId}-phone-${index}`,
    social: (index: number, field: string) => `social-${index}-${field}`,
};
