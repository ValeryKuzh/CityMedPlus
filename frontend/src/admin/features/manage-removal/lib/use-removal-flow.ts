import { useState } from 'react';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { RemovalError } from '../model/removal-error';
import type { IRemovalPlan } from '../model/removal-plan';

interface IRemovalFlowOptions<T> {
    /** Собирает план: узнаёт, что связано с объектом. Ошибка уходит в onPrepareError. */
    prepare: (target: T) => Promise<IRemovalPlan>;
    execute: (target: T) => Promise<void>;
    onDone: (target: T) => void;
    onPrepareError: (message: string) => void;
}

export interface IRemovalFlow {
    preparing: boolean;
    plan: IRemovalPlan | null;
    busy: boolean;
    error: string | null;
    confirm: () => void;
    close: () => void;
}

/** Двухшаговое удаление: сначала план с последствиями, потом выполнение после подтверждения. */
export function useRemovalFlow<T>({ prepare, execute, onDone, onPrepareError }: IRemovalFlowOptions<T>) {
    const [target, setTarget] = useState<T | null>(null);
    const [plan, setPlan] = useState<IRemovalPlan | null>(null);
    const [preparing, setPreparing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const close = () => {
        setTarget(null);
        setPlan(null);
        setError(null);
    };

    const start = async (next: T) => {
        setPreparing(true);
        try {
            const prepared = await prepare(next);
            setTarget(next);
            setPlan(prepared);
            setError(null);
        } catch (failure) {
            onPrepareError(getApiErrorMessage(failure, 'Не удалось проверить связанные данные.'));
        } finally {
            setPreparing(false);
        }
    };

    const confirm = async () => {
        if (target === null) return;
        setBusy(true);
        setError(null);
        try {
            await execute(target);
            close();
            onDone(target);
        } catch (failure) {
            setError(failure instanceof RemovalError ? failure.message : getApiErrorMessage(failure, 'Не удалось удалить.'));
        } finally {
            setBusy(false);
        }
    };

    const flow: IRemovalFlow = { preparing, plan, busy, error, confirm: () => void confirm(), close };
    return { start, flow };
}
