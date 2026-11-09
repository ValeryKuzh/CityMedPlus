import React from 'react';
import styles from './StateBlock.module.css';

interface IStateBlockProps {
    children: React.ReactNode;
    /** Есть у ошибки загрузки: кнопка «Повторить» */
    onRetry?: () => void;
}

/** Пустое место страницы: загрузка, ошибка с повтором, «ничего нет». */
export const StateBlock: React.FC<IStateBlockProps> = ({ children, onRetry }) => (
    <div className={styles.state}>
        <div className={styles.text}>{children}</div>
        {onRetry && (
            <button type="button" className="btn btn--primary btn--sm" onClick={onRetry}>
                Повторить
            </button>
        )}
    </div>
);
