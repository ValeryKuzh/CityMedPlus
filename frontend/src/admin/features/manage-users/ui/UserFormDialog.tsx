import React, { useState } from 'react';
import { ROLE_LABEL, type AdminRole } from '@/admin/entities/session';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { Dialog } from '@/admin/shared/ui/dialog';
import { Field } from '@/admin/shared/ui/field';
import { Switch } from '@/admin/shared/ui/switch';
import { usersAdminApi } from '../api/users-admin.api';
import { validateUserForm } from '../lib/validate-user-form';
import type { IManagedUser } from '../model/managed-user';
import type { UserFormErrors } from '../model/user-form-errors';
import type { IUserFormValues } from '../model/user-form-values';
import styles from './UserFormDialog.module.css';

interface IUserFormDialogProps {
    /** Без пользователя окно создаёт нового сотрудника, с ним — меняет существующего */
    user?: IManagedUser;
    /** Причина, по которой нельзя снять права администратора или отключить (если есть) */
    lockReason?: string | null;
    onSaved: (user: IManagedUser, created: boolean) => void;
    onClose: () => void;
}

const ROLES: AdminRole[] = ['Manager', 'Administrator'];

/** Создание сотрудника (роль по умолчанию — менеджер) и правка его данных. */
export const UserFormDialog: React.FC<IUserFormDialogProps> = ({ user, lockReason = null, onSaved, onClose }) => {
    const isEdit = Boolean(user);
    const [values, setValues] = useState<IUserFormValues>({
        email: user?.email ?? '',
        fullName: user?.fullName ?? '',
        role: user?.role ?? 'Manager',
        password: '',
        isActive: user?.isActive ?? true,
    });
    const [errors, setErrors] = useState<UserFormErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const update = <K extends keyof IUserFormValues>(field: K, value: IUserFormValues[K]) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const inputProps = (field: keyof IUserFormValues) => ({
        id: `user-${field}`,
        'aria-invalid': errors[field] ? (true as const) : undefined,
        'aria-describedby': errors[field] ? `user-${field}-error` : undefined,
    });

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        const found = validateUserForm(values, !isEdit);
        if (Object.keys(found).length > 0) {
            setErrors(found);
            return;
        }

        setBusy(true);
        setFormError(null);
        try {
            const saved = user ? await usersAdminApi.update(user.id, values) : await usersAdminApi.create(values);
            onSaved(saved, !user);
        } catch (error) {
            const server = getValidationErrors(error) as UserFormErrors;
            if (Object.keys(server).length > 0) setErrors(server);
            setFormError(getApiErrorMessage(error, 'Не удалось сохранить сотрудника.'));
        } finally {
            setBusy(false);
        }
    };

    // Роль и доступ единственного администратора (и свои) защищены: см. lockReason
    const locked = isEdit && user?.role === 'Administrator' && lockReason !== null;

    return (
        <Dialog title={isEdit ? 'Данные сотрудника' : 'Новый сотрудник'} onClose={() => !busy && onClose()}>
            <form className={styles.form} onSubmit={(event) => void submit(event)} noValidate>
                <Field label="Имя и фамилия" htmlFor="user-fullName" required error={errors.fullName}>
                    <input {...inputProps('fullName')} className="admin-input" value={values.fullName} maxLength={150} autoComplete="off" onChange={(e) => update('fullName', e.target.value)} />
                </Field>
                <Field label="Email (логин для входа)" htmlFor="user-email" required error={errors.email}>
                    <input {...inputProps('email')} type="email" className="admin-input" value={values.email} maxLength={256} autoComplete="off" onChange={(e) => update('email', e.target.value)} />
                </Field>
                <Field
                    label="Роль"
                    htmlFor="user-role"
                    hint={
                        values.role === 'Manager'
                            ? 'Менеджер видит главную, расписание, заявки, записи и новости.'
                            : 'Администратор видит все разделы и управляет сотрудниками.'
                    }
                    error={errors.role}
                >
                    <select {...inputProps('role')} className="admin-input" value={values.role} disabled={locked} onChange={(e) => update('role', e.target.value as AdminRole)}>
                        {ROLES.map((role) => (
                            <option key={role} value={role}>
                                {ROLE_LABEL[role]}
                            </option>
                        ))}
                    </select>
                </Field>
                {!isEdit && (
                    <Field label="Пароль" htmlFor="user-password" required hint="От 8 знаков, с буквой и цифрой, без пробелов." error={errors.password}>
                        <input {...inputProps('password')} type="text" className="admin-input" value={values.password} maxLength={128} autoComplete="new-password" spellCheck={false} onChange={(e) => update('password', e.target.value)} />
                    </Field>
                )}
                {isEdit && (
                    <Switch
                        checked={values.isActive}
                        onChange={(checked) => update('isActive', checked)}
                        title="Может входить в админку"
                        hint={locked ? (lockReason ?? undefined) : 'Выключенный сотрудник не сможет войти, его сессии завершатся.'}
                        disabled={locked}
                    />
                )}
                {!isEdit && <p className={styles.note}>Передайте сотруднику email и пароль для входа.</p>}
                {formError && (
                    <p className={styles.alert} role="alert">
                        {formError}
                    </p>
                )}
                <div className={styles.actions}>
                    <button type="button" className="btn btn--ghost" disabled={busy} onClick={onClose}>
                        Отмена
                    </button>
                    <button type="submit" className="btn btn--accent" disabled={busy}>
                        {busy ? 'Сохраняем…' : isEdit ? 'Сохранить' : 'Создать'}
                    </button>
                </div>
            </form>
        </Dialog>
    );
};
