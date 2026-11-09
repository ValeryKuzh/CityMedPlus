import React, { useMemo } from 'react';
import { parseNewsBody } from '../../lib/parse-news-body';
import styles from './NewsBody.module.css';

interface INewsBodyProps {
    body: string;
}

/** Текст новости как обычные React-элементы: любая разметка в тексте остаётся текстом. */
export const NewsBody: React.FC<INewsBodyProps> = ({ body }) => {
    const blocks = useMemo(() => parseNewsBody(body), [body]);

    return (
        <div className={styles.body} data-testid="news-body">
            {blocks.map((block, index) => {
                switch (block.type) {
                    case 'heading':
                        return <h2 key={index}>{block.text}</h2>;
                    case 'list':
                        return (
                            <ul key={index}>
                                {block.items.map((item, itemIndex) => (
                                    <li key={itemIndex}>{item}</li>
                                ))}
                            </ul>
                        );
                    default:
                        return <p key={index}>{block.text}</p>;
                }
            })}
        </div>
    );
};
