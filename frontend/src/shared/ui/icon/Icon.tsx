import React from 'react';
import { ICON_PATHS, type IconName } from './icon-paths';

interface IIconProps {
    name: IconName;
    size?: number;
    strokeWidth?: number;
    className?: string;
}

export const Icon: React.FC<IIconProps> = ({ name, size = 24, strokeWidth = 1.8, className }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
        focusable="false"
    >
        <path d={ICON_PATHS[name]} />
    </svg>
);
