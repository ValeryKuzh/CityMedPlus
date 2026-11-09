import React, { useState } from 'react';
import { pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { useSession } from '@/admin/entities/session';
import { usersAdminApi, UserFormDialog, whyCannotSwitchOff, type IManagedUser } from '@/admin/features/manage-users';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { Banner } from '@/admin/shared/ui/banner';
import { ConfirmDialog } from '@/admin/shared/ui/confirm-dialog';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { StateBlock } from '@/admin/shared/ui/state-block';
import { UserRow } from './UserRow';
import styles from './UsersPage.module.css';

type Message = { type: 'success' | 'error'; text: string };
type FormTarget = { user?: IManagedUser } | null;

/** Сотрудники админки: создание менеджеров и администраторов, отключение и возврат доступа. */
export const UsersPage: React.FC = () => {
    const session = useSession();
    const currentUserId = session?.user.id;
    const users = useAsyncData('admin-users', () => usersAdminApi.getAll());

    const [message, setMessage] = useState<Message | null>(null);
    const [form, setForm] = useState<FormTarget>(null);
    const [deactivating, setDeactivating] = useState<IManagedUser | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [confirmError, setConfirmError] = useState<string | null>(null);

    const list = users.data ?? [];

    const confirmDeactivate = async () => {
        if (!deactivating) return;
        setBusyId(deactivating.id);
        setConfirmError(null);
        try {
            await usersAdminApi.deactivate(deactivating.id);
            setMessage({ type: 'success', text: `${deactivating.fullName} отключён: войти в админку он больше не сможет.` });
            setDeactivating(null);
            users.retry();
        } catch (error) {
            setConfirmError(getApiErrorMessage(error, 'Не удалось отключить сотрудника.'));
        } finally {
            setBusyId(null);
        }
    };

    const activate = async (user: IManagedUser) => {
        setBusyId(user.id);
        setMessage(null);
        try {
            await usersAdminApi.update(user.id, { email: user.email, fullName: user.fullName, role: user.role, isActive: true, password: '' });
            setMessage({ type: 'success', text: `${user.fullName} снова может входить в админку.` });
            users.retry();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error, 'Не удалось включить сотрудника.') });
        } finally {
            setBusyId(null);
        }
    };

    return (
        <>
            <PageHeader
                title="Пользователи"
                description="Менеджеры работают с расписанием, заявками, записями и новостями. Администраторам доступны все разделы."
                actions={
                    <button type="button" className="btn btn--accent" onClick={() => setForm({})}>
                        <Icon name="plus" strokeWidth={2.2} />
                        Добавить сотрудника
                    </button>
                }
            />

            {message && (
                <Banner type={message.type} onClose={() => setMessage(null)}>
                    {message.text}
                </Banner>
            )}

            {users.error ? (
                <StateBlock onRetry={users.retry}>
                    <p>{getApiErrorMessage(users.error, 'Не удалось загрузить сотрудников.')}</p>
                </StateBlock>
            ) : !users.data ? (
                <StateBlock>Загружаем сотрудников…</StateBlock>
            ) : (
                <div className={`${styles.table} ${users.isLoading ? styles.tableStale : ''}`}>
                    <div className={styles.summaryLine}>
                        {list.length} {pluralize(list.length, ['сотрудник', 'сотрудника', 'сотрудников'])}
                    </div>
                    <ul className={styles.rows}>
                        {list.map((user) => (
                            <UserRow
                                key={user.id}
                                user={user}
                                isSelf={user.id === currentUserId}
                                lockReason={whyCannotSwitchOff(user, list, currentUserId)}
                                busy={busyId === user.id}
                                onEdit={() => setForm({ user })}
                                onDeactivate={() => {
                                    setConfirmError(null);
                                    setDeactivating(user);
                                }}
                                onActivate={() => void activate(user)}
                            />
                        ))}
                    </ul>
                </div>
            )}

            {form && (
                <UserFormDialog
                    user={form.user}
                    lockReason={form.user ? whyCannotSwitchOff(form.user, list, currentUserId) : null}
                    onClose={() => setForm(null)}
                    onSaved={(saved, created) => {
                        setForm(null);
                        setMessage({ type: 'success', text: created ? `Сотрудник ${saved.fullName} добавлен.` : `Данные сотрудника ${saved.fullName} сохранены.` });
                        users.retry();
                    }}
                />
            )}

            {deactivating && (
                <ConfirmDialog
                    title="Отключить сотрудника?"
                    confirmLabel="Отключить"
                    busy={busyId === deactivating.id}
                    error={confirmError}
                    onConfirm={() => void confirmDeactivate()}
                    onClose={() => busyId === null && setDeactivating(null)}
                >
                    <p>
                        {deactivating.fullName} ({deactivating.email}) потеряет доступ к админке, все его сессии завершатся. Данные сохранятся, позже доступ можно вернуть кнопкой «Включить».
                    </p>
                </ConfirmDialog>
            )}
        </>
    );
};
