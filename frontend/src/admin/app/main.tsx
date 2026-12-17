// Глобальные стили первыми, чтобы CSS-модули компонентов могли их переопределять.
import '@/app/styles.css';
import './admin.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AdminRouter } from './AdminRouter';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrowserRouter basename="/admin">
            <AdminRouter />
        </BrowserRouter>
    </React.StrictMode>
);
