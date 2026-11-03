import axios from 'axios';
import { ENV } from '@/shared/config'; // Импортируем из нашего нового конфига

export const $api = axios.create({
    baseURL: ENV.API_URL, // Берем из централизованного конфига
    headers: {
        'Content-Type': 'application/json',
    },
});