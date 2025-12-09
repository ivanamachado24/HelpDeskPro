'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-toastify';
import {
    ArrowLeftIcon,
    PaperAirplaneIcon,
    UserCircleIcon,
    ClockIcon,
    CalendarIcon,
    EnvelopeIcon
} from '@heroicons/react/24/outline';
import {
    UserCircleIcon as UserCircleSolid,
    ShieldCheckIcon
} from '@heroicons/react/24/solid';

interface Ticket {
    _id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    email: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    createdBy: { _id: string; name: string; email: string };
    assignedTo?: { _id: string; name: string; email: string };
}

interface Comment {
    _id: string;
    message: string;
    createdAt: string;
    author: { _id: string; name: string; role: string };
}

export default function TicketDetailPage() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const ticketId = params?.id as string;

    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [newComment, setNewComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [status, setStatus] = useState('');
    const [priority, setPriority] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user && ticketId) {
            fetchTicket();
            fetchComments();
        }
    }, [user, ticketId]);

    const fetchTicket = async () => {
        try {
            const response = await fetch(`/api/tickets/${ticketId}`);
            const data = await response.json();

            if (data.success) {
                setTicket(data.ticket);
                setStatus(data.ticket.status);
                setPriority(data.ticket.priority);
            } else {
                setError(data.error || 'Failed to fetch ticket');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to fetch ticket');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const response = await fetch(`/api/comments?ticketId=${ticketId}`);
            const data = await response.json();

            if (data.success) {
                setComments(data.comments);
            }
        } catch (err: any) {
            console.error('Failed to fetch comments:', err);
        }
    };

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newComment.trim()) {
            const errorMsg = 'Comment cannot be empty';
            setError(errorMsg);
            toast.error(errorMsg);
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const response = await fetch('/api/comments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ticketId,
                    author: user?.id,
                    message: newComment,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setNewComment('');
                fetchComments();
                toast.success('Comment added successfully');
            } else {
                const errorMsg = data.error || 'Failed to add comment';
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (err: any) {
            const errorMsg = err.message || 'Network error. Please check your connection';
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateTicket = async () => {
        setIsUpdating(true);
        setError('');

        try {
            const response = await fetch(`/api/tickets/${ticketId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    priority,
                    userRole: user?.role,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setTicket(data.ticket);
                toast.success('Ticket updated successfully');
            } else {
                const errorMsg = data.error || 'Failed to update ticket';
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (err: any) {
            const errorMsg = err.message || 'Network error. Please check your connection';
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsUpdating(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center animate-pulse">
                    <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading ticket...</p>
                </div>
            </div>
        );
    }

    if (error && !ticket) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="card-modern p-12 text-center max-w-md">
                    <p className="text-red-600 text-lg mb-4">{error}</p>
                    <Button variant="primary" size="md" onClick={() => router.back()}>
                        <ArrowLeftIcon className="w-5 h-5" />
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    if (!ticket) return null;

    return (
        <div className="min-h-screen bg-gray-50 animate-fade-in">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.back()}
                    className="mb-6 animate-slide-down"
                >
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back
                </Button>

                <div className="card-modern p-8 mb-6 animate-slide-up">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-gray-900 mb-4">{ticket.title}</h1>
                            <div className="flex flex-wrap gap-2 mb-4">
                                <Badge variant="status" value={ticket.status} />
                                <Badge variant="priority" value={ticket.priority} />
                            </div>
                        </div>
                    </div>

                    <p className="text-gray-700 text-lg mb-6 leading-relaxed">{ticket.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gray-50 rounded-xl">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-gray-700">
                                <UserCircleIcon className="w-5 h-5 text-gray-500" />
                                <span className="font-semibold">Created by:</span>
                                <span>{ticket.createdBy?.name || ticket.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <EnvelopeIcon className="w-5 h-5 text-gray-500" />
                                <span className="font-semibold">Email:</span>
                                <span>{ticket.email}</span>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-gray-700">
                                <CalendarIcon className="w-5 h-5 text-gray-500" />
                                <span className="font-semibold">Created:</span>
                                <span>{formatDate(ticket.createdAt)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <ClockIcon className="w-5 h-5 text-gray-500" />
                                <span className="font-semibold">Updated:</span>
                                <span>{formatDate(ticket.updatedAt)}</span>
                            </div>
                        </div>
                    </div>

                    {user?.role === 'agent' && (
                        <div className="mt-8 pt-8 border-t border-gray-200">
                            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <ShieldCheckIcon className="w-6 h-6 text-rose-500" />
                                Agent Controls
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        className="input-modern"
                                    >
                                        <option value="open">Open</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="resolved">Resolved</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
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
                                <div className="flex items-end">
                                    <Button
                                        variant="primary"
                                        size="md"
                                        onClick={handleUpdateTicket}
                                        disabled={isUpdating}
                                        className="w-full"
                                    >
                                        {isUpdating ? 'Updating...' : 'Update Ticket'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="card-modern p-8 animate-slide-up">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Comments</h2>

                    <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
                        {comments.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-xl">
                                <p className="text-gray-500">No comments yet. Be the first to comment!</p>
                            </div>
                        ) : (
                            comments.map((comment) => {
                                const isAgent = comment.author.role === 'agent';
                                return (
                                    <div
                                        key={comment._id}
                                        className={`flex gap-3 animate-slide-up ${isAgent ? 'flex-row-reverse' : ''}`}
                                    >
                                        <div className={`flex-shrink-0 ${isAgent ? 'bg-rose-100' : 'bg-gray-100'} rounded-full p-2`}>
                                            {isAgent ? (
                                                <ShieldCheckIcon className="w-6 h-6 text-rose-500" />
                                            ) : (
                                                <UserCircleSolid className="w-6 h-6 text-gray-600" />
                                            )}
                                        </div>
                                        <div className={`flex-1 ${isAgent ? 'items-end' : 'items-start'} flex flex-col`}>
                                            <div className={`${isAgent ? 'bg-rose-500 text-white' : 'bg-white border border-gray-200'} rounded-2xl px-4 py-3 max-w-md shadow-sm`}>
                                                <p className={`font-semibold text-sm mb-1 ${isAgent ? 'text-rose-100' : 'text-gray-900'}`}>
                                                    {comment.author.name}
                                                    {isAgent && <span className="ml-2 text-xs bg-rose-600 px-2 py-0.5 rounded-full">Agent</span>}
                                                </p>
                                                <p className={`${isAgent ? 'text-white' : 'text-gray-700'}`}>{comment.message}</p>
                                            </div>
                                            <span className="text-xs text-gray-500 mt-1 px-2">
                                                {formatDate(comment.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <form onSubmit={handleAddComment} className="mt-6">
                        <div className="flex gap-3">
                            <div className="flex-1">
                                <textarea
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Type your comment..."
                                    rows={3}
                                    className="input-modern resize-none"
                                    disabled={isSubmitting}
                                />
                            </div>
                            <div className="flex items-end">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="md"
                                    disabled={isSubmitting || !newComment.trim()}
                                    className="h-fit"
                                >
                                    <PaperAirplaneIcon className="w-5 h-5" />
                                    {isSubmitting ? 'Sending...' : 'Send'}
                                </Button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
