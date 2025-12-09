import React from 'react';
import { Badge } from './Badge';
import { Button } from './Button';
import { ClockIcon, UserIcon } from '@heroicons/react/24/outline';

interface Ticket {
    _id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    createdAt: string;
    name?: string;
}

interface CardProps {
    ticket: Ticket;
    onViewDetails: (id: string) => void;
}

export function Card({ ticket, onViewDetails }: CardProps) {
    const truncateDescription = (text: string, maxLength: number = 100) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diffInHours < 1) return 'Just now';
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInHours < 48) return 'Yesterday';
        return date.toLocaleDateString();
    };

    return (
        <div className="card-modern card-interactive group animate-slide-up">
            <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-rose-500 transition-colors line-clamp-2 flex-1">
                        {ticket.title}
                    </h3>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {truncateDescription(ticket.description)}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="status" value={ticket.status} />
                    <Badge variant="priority" value={ticket.priority} />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                            <UserIcon className="w-4 h-4" />
                            <span>{ticket.name || 'Unknown'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <ClockIcon className="w-4 h-4" />
                            <span>{formatDate(ticket.createdAt)}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-4">
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onViewDetails(ticket._id)}
                        className="w-full"
                    >
                        View Details →
                    </Button>
                </div>
            </div>
        </div>
    );
}
