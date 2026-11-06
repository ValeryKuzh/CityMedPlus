import React, { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { ADMIN_PANEL_ROLES, authApi, sessionStore, useSession } from '@/admin/entities/session';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { Field } from '@/admin/shared/ui/field';
import styles from './LoginPage.module.css';

export const LoginPage: React.FC = () => {
    const session = useSession();
    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as { from?: string } | null)?.from ?? '/doctors';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (session) {
        return <Navigate to={from} replace />;
    }

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        setSubmitting(true);

        try {
            const next = await authApi.login(email.trim(), password);
            if (!ADMIN_PANEL_ROLES.includes(next.user.role)) {
                setError('У этой учётной записи нет доступа к админке.');
                await authApi.logout(next.refreshToken);
                return;
            }
            sessionStore.set(next);
            navigate(from, { replace: true });
        } catch (err) {
            // 401 и 400 на входе — неверная пара; не уточняем, что именно, чтобы не помогать подбору
            const status = isAxiosError(err) ? err.response?.status : undefined;
            setError(status === 401 || status === 400 ? 'Неверная почта или пароль.' : getApiErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className={styles.page}>
            <div className={styles.card}>
                <div className={styles.brand}>
                    <img src="/icon.svg" alt="" className={styles.logo} />
                    <div>
                        <span className={styles.name}>
                            СитиМед<span className={styles.plus}>Плюс</span>
                        </span>
                        <span className={styles.caption}>Админка для сотрудников</span>
                    </div>
                </div>

                <h1 className={styles.title}>Вход</h1>

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <Field label="Электронная почта" htmlFor="email">
                        <input
                            id="email"
                            type="email"
                            className="admin-input"
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoFocus
                        />
                    </Field>
                    <Field label="Пароль" htmlFor="password">
                        <input
                            id="password"
                            type="password"
                            className="admin-input"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Field>

                    {error && (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    )}

                    <button type="submit" className="btn btn--primary" disabled={submitting || !email || !password}>
                        {submitting ? 'Входим…' : 'Войти'}
                    </button>
                </form>

                <p className={styles.note}>Нет доступа или забыли пароль — обратитесь к администратору.</p>
            </div>
        </main>
    );
};
