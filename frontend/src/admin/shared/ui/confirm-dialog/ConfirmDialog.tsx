import React from 'react';
import { Dialog } from '@/admin/shared/ui/dialog';
import styles from './ConfirmDialog.module.css';

interface IConfirmDialogProps {
    title: string;
    children: React.ReactNode;
    /** Без подписи окно только сообщает и закрывается кнопкой «Понятно» */
    confirmLabel?: string;
    busy?: boolean;
    error?: string | null;
    onConfirm?: () => void;
    onClose: () => void;
}

/** Подтверждение опасного действия или короткое сообщение, почему действие невозможно. */
export const ConfirmDialog: React.FC<IConfirmDialogProps> = ({ title, children, confirmLabel, busy = false, error = null, onConfirm, onClose }) => (
    <Dialog title={title} onClose={onClose}>
        <div className={styles.body}>
            {children}
            {error && (
                <p className={styles.alert} role="alert">
                    {error}
                </p>
            )}
        </div>
        <div className={styles.actions}>
            {confirmLabel && onConfirm ? (
                <>
                    <button type="button" className="btn btn--ghost" disabled={busy} onClick={onClose}>
                        Отмена
                    </button>
                    <button type="button" className="btn btn--danger" disabled={busy} onClick={onConfirm} data-confirm>
                        {busy ? 'Удаляем…' : confirmLabel}
                    </button>
                </>
            ) : (
                <button type="button" className="btn btn--primary" onClick={onClose}>
                    Понятно
                </button>
            )}
        </div>
    </Dialog>
);
