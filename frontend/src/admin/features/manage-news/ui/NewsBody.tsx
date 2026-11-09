import React, { useMemo } from 'react';
import { parseNewsBody } from '../lib/parse-news-body';
import styles from './NewsBody.module.css';

/** Текст статьи как React-элементы: HTML не вставляется, всё выводится текстом. */
export const NewsBody: React.FC<{ body: string }> = ({ body }) => {
    const blocks = useMemo(() => parseNewsBody(body), [body]);

    return (
        <div className={styles.body}>
            {blocks.map((block, index) => {
                if (block.type === 'heading') return <h3 key={index}>{block.text}</h3>;
                if (block.type === 'list') {
                    return (
                        <ul key={index}>
                            {block.items.map((item, itemIndex) => (
                                <li key={itemIndex}>{item}</li>
                            ))}
                        </ul>
                    );
                }
                return <p key={index}>{block.text}</p>;
            })}
        </div>
    );
};
