export const ENV = {
    API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', // Базовый URL для запросов к бэкенду
    TIMEOUT: 10000, // Максимальное время ожидания запроса
    /** VITE_USE_MOCKS=true — работать на демо-данных без запущенного бэкенда */
    USE_MOCKS: import.meta.env.VITE_USE_MOCKS === 'true',
} as const;
