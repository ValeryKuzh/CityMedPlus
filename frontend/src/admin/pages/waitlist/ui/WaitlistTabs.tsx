import React from 'react';
import { WAITLIST_STATUS_LABEL, type WaitlistStatus } from '@/admin/features/manage-booking';
import own from './WaitlistTabs.module.css';

interface IProps {
    tabs: WaitlistStatus[];
    active: WaitlistStatus;
    counts: Partial<Record<WaitlistStatus, number>>;
    onChange: (status: WaitlistStatus) => void;
}

export const WaitlistTabs: React.FC<IProps> = ({ tabs, active, counts, onChange }) => (
    <div className={own.tabs} role="group" aria-label="Статус">
        {tabs.map((item) => (
            <button key={item} type="button" className={`${own.tab} ${active === item ? own.tabOn : ''}`} aria-pressed={active === item} onClick={() => onChange(item)}>
                {WAITLIST_STATUS_LABEL[item]}
                {counts[item] != null && <span className={own.count}>{counts[item]}</span>}
            </button>
        ))}
    </div>
);
