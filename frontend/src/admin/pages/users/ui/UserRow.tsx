import React from 'react';
import { ROLE_LABEL } from '@/admin/entities/session';
import type { IManagedUser } from '@/admin/features/manage-users';
import styles from './UsersPage.module.css';

interface IUserRowProps {
    user: IManagedUser;
    isSelf: boolean;
    /** Почему отключить нельзя (null — можно) */
    lockReason: string | null;
    busy: boolean;
    onEdit: () => void;
    onDeactivate: () => void;
    onActivate: () => void;
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const UserRow: React.FC<IUserRowProps> = ({ user, isSelf, lockReason, busy, onEdit, onDeactivate, onActivate }) => (
    <li className={`${styles.row} ${user.isActive ? '' : styles.rowOff}`}>
        <div className={styles.main}>
            <span className={styles.name}>
                {user.fullName}
                {isSelf && <span className={styles.self}>это вы</span>}
            </span>
            <span className={styles.email}>{user.email}</span>
            <span className={styles.login}>{user.lastLoginAtUtc ? `Входил: ${dateFormat.format(new Date(user.lastLoginAtUtc))}` : 'Ещё не входил'}</span>
        </div>
        <div className={styles.badges}>
            <span className={`${styles.badge} ${user.role === 'Administrator' ? styles.roleAdmin : styles.roleManager}`}>{ROLE_LABEL[user.role]}</span>
            <span className={`${styles.badge} ${user.isActive ? styles.stateOn : styles.stateOff}`}>{user.isActive ? 'Активен' : 'Отключён'}</span>
        </div>
        <div className={styles.actions}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onEdit} aria-label={`Изменить: ${user.fullName}`}>
                Изменить
            </button>
            {user.isActive ? (
                <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    disabled={busy || lockReason !== null}
                    title={lockReason ?? undefined}
                    onClick={onDeactivate}
                    aria-label={`Отключить: ${user.fullName}`}
                >
                    Отключить
                </button>
            ) : (
                <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={onActivate} aria-label={`Включить: ${user.fullName}`}>
                    Включить
                </button>
            )}
        </div>
    </li>
);
