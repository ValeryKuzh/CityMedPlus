import React from 'react';
import { SHOWCASE_ITEMS } from '../model/showcase-items';
import { ShowcaseSection } from './ShowcaseSection';
import styles from './Showcase.module.css';

export const Showcase: React.FC = () => (
    <div className={styles.showcase}>
        {SHOWCASE_ITEMS.map((item, index) => (
            <ShowcaseSection key={item.sectionId} item={item} eager={index === 0} />
        ))}
    </div>
);
