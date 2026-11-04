import { useCallback, useEffect, useState } from 'react';

interface IAsyncResult<T> {
    key: string;
    data?: T;
    error?: unknown;
}

/**
 * Загружает данные при каждом изменении ключа.
 * Пока идёт новый запрос, возвращает предыдущие данные — так список не «мигает» при фильтрации.
 */
export function useAsyncData<T>(key: string, load: () => Promise<T>) {
    const [result, setResult] = useState<IAsyncResult<T> | null>(null);
    const [attempt, setAttempt] = useState(0);
    const requestKey = `${key}#${attempt}`;

    useEffect(() => {
        let cancelled = false;

        load().then(
            (data) => !cancelled && setResult({ key: requestKey, data }),
            (error: unknown) => !cancelled && setResult({ key: requestKey, error }),
        );

        return () => {
            cancelled = true;
        };
        // load полностью определяется ключом запроса
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [requestKey]);

    const retry = useCallback(() => setAttempt((value) => value + 1), []);
    const isLoading = result?.key !== requestKey;

    return {
        data: result?.data,
        error: isLoading ? undefined : result?.error,
        isLoading,
        retry,
    };
}
