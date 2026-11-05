import React from 'react';
import { BRAND_PATHS, type BrandName } from './brand-paths';

interface IBrandIconProps {
    name: BrandName;
    size?: number;
    className?: string;
}

/** Залитый логотип соцсети или мессенджера (цвет — currentColor). */
export const BrandIcon: React.FC<IBrandIconProps> = ({ name, size = 22, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" focusable="false">
        <path d={BRAND_PATHS[name]} />
    </svg>
);
