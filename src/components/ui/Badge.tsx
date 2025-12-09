import React from 'react';
import {
    CheckCircleIcon,
    ClockIcon,
    ExclamationCircleIcon,
    XCircleIcon,
    ArrowUpIcon,
    MinusIcon,
    ArrowDownIcon
} from '@heroicons/react/24/solid';

interface BadgeProps {
    variant?: 'status' | 'priority';
    value: string;
    className?: string;
}

export function Badge({ variant = 'status', value, className = '' }: BadgeProps) {
    const baseStyles = 'badge-modern';

    const statusConfig: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
        open: {
            bg: 'bg-emerald-100',
            text: 'text-emerald-800',
            icon: <CheckCircleIcon className="w-3.5 h-3.5" />
        },
        'in-progress': {
            bg: 'bg-rose-100',
            text: 'text-rose-800',
            icon: <ClockIcon className="w-3.5 h-3.5" />
        },
        resolved: {
            bg: 'bg-amber-100',
            text: 'text-amber-800',
            icon: <ExclamationCircleIcon className="w-3.5 h-3.5" />
        },
        closed: {
            bg: 'bg-red-100',
            text: 'text-red-800',
            icon: <XCircleIcon className="w-3.5 h-3.5" />
        },
    };

    const priorityConfig: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
        low: {
            bg: 'bg-emerald-50',
            text: 'text-emerald-700',
            icon: <ArrowDownIcon className="w-3.5 h-3.5" />
        },
        medium: {
            bg: 'bg-yellow-50',
            text: 'text-yellow-700',
            icon: <MinusIcon className="w-3.5 h-3.5" />
        },
        high: {
            bg: 'bg-red-50',
            text: 'text-red-700',
            icon: <ArrowUpIcon className="w-3.5 h-3.5" />
        },
    };

    const config = variant === 'status' ? statusConfig : priorityConfig;
    const item = config[value.toLowerCase()] || config.open || config.low;

    const displayText = value.replace('_', ' ').toUpperCase();

    return (
        <span className={`${baseStyles} ${item.bg} ${item.text} ${className}`}>
            {item.icon}
            {displayText}
        </span>
    );
}
