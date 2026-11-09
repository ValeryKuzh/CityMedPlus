/** Значения формы услуги (числа — строками, как в полях ввода). */
export interface IServiceFormValues {
    directionId: string;
    title: string;
    /** Цена с точкой или запятой: «45», «12,50» */
    price: string;
    isPriceFrom: boolean;
    durationMinutes: string;
    /** Заказ через заявку на сайте; длительность тогда обязательна */
    isOnlineBookable: boolean;
    preparation: string;
    sortOrder: string;
    isActive: boolean;
}

export type ServiceFormErrors = Partial<Record<keyof IServiceFormValues, string>>;
