import React from 'react';
import { ConfirmDialog } from '@/admin/shared/ui/confirm-dialog';
import type { IRemovalFlow } from '../lib/use-removal-flow';
import styles from './RemovalDialog.module.css';

interface IRemovalDialogProps {
    flow: IRemovalFlow;
}

/** Окно двухшагового удаления: либо запрет с причиной, либо подтверждение со списком последствий. */
export const RemovalDialog: React.FC<IRemovalDialogProps> = ({ flow }) => {
    const { plan } = flow;
    if (!plan) return null;

    if (plan.blocked) {
        return (
            <ConfirmDialog title={plan.title} onClose={flow.close}>
                <p>{plan.blocked}</p>
            </ConfirmDialog>
        );
    }

    return (
        <ConfirmDialog title={plan.title} confirmLabel={plan.confirmLabel} busy={flow.busy} error={flow.error} onConfirm={flow.confirm} onClose={flow.close}>
            <p>{plan.intro}</p>
            {plan.lines.length > 0 && (
                <ul className={styles.list}>
                    {plan.lines.map((line) => (
                        <li key={line}>{line}</li>
                    ))}
                </ul>
            )}
            {plan.outro && <p className={styles.outro}>{plan.outro}</p>}
        </ConfirmDialog>
    );
};
