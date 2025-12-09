'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-toastify';
import {
    PlusIcon,
    TicketIcon,
    XMarkIcon,
    ExclamationTriangleIcon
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

export default function ClientDashboard() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreateForm, setShowCreateForm] = useState(false);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'client')) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) {
            fetchTickets();
        }
    }, [user]);

    const fetchTickets = async () => {
        try {
            const response = await fetch(`/api/tickets?userId=${user?.id}&role=client`);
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

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            const errorMsg = 'Title is required';
            setError(errorMsg);
            toast.error(errorMsg);
            return;
        }

        if (!description.trim()) {
            const errorMsg = 'Description is required';
            setError(errorMsg);
            toast.error(errorMsg);
            return;
        }

        try {
            const response = await fetch('/api/tickets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    description,
                    priority,
                    createdBy: user?.id,
                    email: user?.email,
                    name: user?.name,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setTitle('');
                setDescription('');
                setPriority('medium');
                setShowCreateForm(false);
                fetchTickets();
                toast.success('Ticket created successfully');
            } else {
                const errorMsg = data.error || 'Failed to create ticket';
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (err: any) {
            const errorMsg = err.message || 'Network error. Please check your connection';
            setError(errorMsg);
            toast.error(errorMsg);
        }
    };

    const handleViewDetails = (id: string) => {
        router.push(`/tickets/${id}`);
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center animate-pulse">
                    <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading your tickets...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 animate-fade-in">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8 animate-slide-down">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Tickets</h1>
                            <p className="text-gray-600">View and manage your support tickets</p>
                        </div>
                        <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-xl shadow-md">
                            <TicketIcon className="w-6 h-6 text-rose-500" />
                            <div>
                                <p className="text-sm text-gray-600">Total Tickets</p>
                                <p className="text-2xl font-bold text-gray-900">{tickets.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-6 animate-slide-up">
                    <Button
                        variant="primary"
                        size="lg"
                        onClick={() => setShowCreateForm(!showCreateForm)}
                        className="shadow-lg"
                    >
                        {showCreateForm ? (
                            <>
                                <XMarkIcon className="w-5 h-5" />
                                Cancel
                            </>
                        ) : (
                            <>
                                <PlusIcon className="w-5 h-5" />
                                Create New Ticket
                            </>
                        )}
                    </Button>
                </div>

                {showCreateForm && (
                    <div className="card-modern p-8 mb-8 animate-scale-in">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-rose-100 p-3 rounded-lg">
                                <TicketIcon className="w-6 h-6 text-rose-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Create New Ticket</h2>
                        </div>

                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-6 animate-slide-down">
                                <div className="flex items-center gap-3">
                                    <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                                    <p className="text-red-700 font-medium">{error}</p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleCreateTicket} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    className="input-modern"
                                    placeholder="Brief description of the issue"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                    rows={5}
                                    className="input-modern resize-none"
                                    placeholder="Detailed description of your issue"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Priority
                                </label>
                                <select
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    className="input-modern"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>

                            <div className="flex gap-3">
                                <Button type="submit" variant="primary" size="lg" className="flex-1">
                                    <PlusIcon className="w-5 h-5" />
                                    Submit Ticket
                                </Button>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="lg"
                                    onClick={() => setShowCreateForm(false)}
                                >
                                    <XMarkIcon className="w-5 h-5" />
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {tickets.length === 0 ? (
                    <div className="card-modern p-16 text-center animate-scale-in">
                        <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <TicketIcon className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No tickets found</h3>
                        <p className="text-gray-600 mb-6">Create your first ticket to get started</p>
                        <Button
                            variant="primary"
                            size="md"
                            onClick={() => setShowCreateForm(true)}
                        >
                            <PlusIcon className="w-5 h-5" />
                            Create Ticket
                        </Button>
                    </div>
                ) : (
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
                )}
            </div>
        </div>
    );
}
