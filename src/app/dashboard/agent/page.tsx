'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-toastify';
import {
    FunnelIcon,
    TicketIcon,
    ChartBarIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';

interface Ticket {
    _id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    createdAt: string;
    name?: string;
}

export default function AgentDashboard() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'agent')) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) {
            fetchTickets();
        }
    }, [user, statusFilter, priorityFilter]);

    const fetchTickets = async () => {
        try {
            let url = `/api/tickets?role=agent`;
            if (statusFilter) url += `&status=${statusFilter}`;
            if (priorityFilter) url += `&priority=${priorityFilter}`;

            const response = await fetch(url);
            const data = await response.json();

            if (data.success) {
                setTickets(data.tickets);
            } else {
                setError(data.error || 'Failed to fetch tickets');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to fetch tickets');
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewDetails = (id: string) => {
        router.push(`/tickets/${id}`);
    };

    const clearFilters = () => {
        setStatusFilter('');
        setPriorityFilter('');
    };

    const getTicketStats = () => {
        const open = tickets.filter(t => t.status === 'open').length;
        const inProgress = tickets.filter(t => t.status === 'in_progress').length;
        const closed = tickets.filter(t => t.status === 'closed').length;
        return { open, inProgress, closed, total: tickets.length };
    };

    const stats = getTicketStats();

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center animate-pulse">
                    <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 animate-fade-in">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8 animate-slide-down">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Agent Dashboard</h1>
                    <p className="text-gray-600">Manage all support tickets</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 animate-slide-up">
                    <div className="card-modern p-6 bg-gradient-to-br from-rose-50 to-rose-100 border-l-4 border-rose-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-rose-500 mb-1">Total Tickets</p>
                                <p className="text-3xl font-bold text-rose-900">{stats.total}</p>
                            </div>
                            <TicketIcon className="w-12 h-12 text-rose-500 opacity-50" />
                        </div>
                    </div>

                    <div className="card-modern p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 border-l-4 border-emerald-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-emerald-700 mb-1">Open</p>
                                <p className="text-3xl font-bold text-emerald-900">{stats.open}</p>
                            </div>
                            <ChartBarIcon className="w-12 h-12 text-emerald-700 opacity-50" />
                        </div>
                    </div>

                    <div className="card-modern p-6 bg-gradient-to-br from-amber-50 to-amber-100 border-l-4 border-amber-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-amber-700 mb-1">In Progress</p>
                                <p className="text-3xl font-bold text-amber-900">{stats.inProgress}</p>
                            </div>
                            <ChartBarIcon className="w-12 h-12 text-amber-700 opacity-50" />
                        </div>
                    </div>

                    <div className="card-modern p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-l-4 border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-700 mb-1">Closed</p>
                                <p className="text-3xl font-bold text-gray-900">{stats.closed}</p>
                            </div>
                            <ChartBarIcon className="w-12 h-12 text-gray-700 opacity-50" />
                        </div>
                    </div>
                </div>

                <div className="card-modern p-6 mb-8 animate-slide-up">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-rose-100 p-2 rounded-lg">
                            <FunnelIcon className="w-5 h-5 text-rose-500" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                    </div>

                    <div className="mb-6">
                        <p className="text-sm font-semibold text-gray-700 mb-3">Quick Filters</p>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => { setStatusFilter('open'); setPriorityFilter(''); }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${statusFilter === 'open'
                                    ? 'bg-emerald-700 text-white shadow-md'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    }`}
                            >
                                Open Tickets
                            </button>
                            <button
                                onClick={() => { setStatusFilter('in_progress'); setPriorityFilter(''); }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${statusFilter === 'in_progress'
                                    ? 'bg-rose-500 text-white shadow-md'
                                    : 'bg-rose-50 text-rose-500 hover:bg-rose-100'
                                    }`}
                            >
                                In Progress
                            </button>
                            <button
                                onClick={() => { setStatusFilter(''); setPriorityFilter('high'); }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${priorityFilter === 'high'
                                    ? 'bg-red-700 text-white shadow-md'
                                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                                    }`}
                            >
                                High Priority
                            </button>
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all"
                            >
                                Clear All
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Filter by Status
                            </label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="input-modern"
                            >
                                <option value="">All Statuses</option>
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Filter by Priority
                            </label>
                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                className="input-modern"
                            >
                                <option value="">All Priorities</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-6 animate-slide-down">
                        <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {tickets.length === 0 ? (
                    <div className="card-modern p-16 text-center animate-scale-in">
                        <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <TicketIcon className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No tickets found</h3>
                        <p className="text-gray-600">
                            {statusFilter || priorityFilter
                                ? 'Try adjusting your filters'
                                : 'No tickets available at the moment'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="mb-4 flex items-center justify-between">
                            <p className="text-sm text-gray-600 font-medium">
                                Showing {tickets.length} ticket{tickets.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {tickets.map((ticket, index) => (
                                <div
                                    key={ticket._id}
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                    className="animate-slide-up"
                                >
                                    <Card ticket={ticket} onViewDetails={handleViewDetails} />
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
