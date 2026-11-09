import React, { useState } from 'react';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { InfoPagePanel, type InfoPageKind } from './InfoPagePanel';
import styles from './InfoPagesEditPage.module.css';

const TABS: { kind: InfoPageKind; label: string }[] = [
    { kind: 'about', label: 'О центре' },
    { kind: 'insurance', label: 'ДМС' },
];

/** Тексты страниц «О центре» и «ДМС». Данные уходят на сайт после сохранения. */
export const InfoPagesEditPage: React.FC = () => {
    const [active, setActive] = useState<InfoPageKind>('about');

    return (
        <>
            <PageHeader title="О центре и ДМС" description="Тексты информационных страниц сайта и список страховых компаний." />

            <div className={styles.tabs} role="tablist" aria-label="Страница сайта">
                {TABS.map((tab) => (
                    <button
                        key={tab.kind}
                        type="button"
                        role="tab"
                        id={`tab-${tab.kind}`}
                        aria-selected={active === tab.kind}
                        aria-controls={`panel-${tab.kind}`}
                        className={`${styles.tab} ${active === tab.kind ? styles.tabActive : ''}`}
                        onClick={() => setActive(tab.kind)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {TABS.map((tab) => (
                <div key={tab.kind} id={`panel-${tab.kind}`} role="tabpanel" aria-labelledby={`tab-${tab.kind}`} hidden={active !== tab.kind}>
                    <InfoPagePanel kind={tab.kind} />
                </div>
            ))}
        </>
    );
};
