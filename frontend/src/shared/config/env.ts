export const ENV = {
    API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', // Базовый URL для запросов к бэкенду
    TIMEOUT: 10000, //Максиммальное время ожидания запроса
    
    // Здесь же можно хранить другие глобальные константы приложения, например:
    // APP_NAME: 'CityMedPlus',
} as const;