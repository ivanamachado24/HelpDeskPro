import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Comment from '@/models/Comment';
import Ticket from '@/models/Ticket';
import User from '@/models/User';
import { sendEmail, ticketResponseEmail } from '@/lib/email';

// GET /api/comments - Get comments for a ticket
export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const ticketId = searchParams.get('ticketId');

        if (!ticketId) {
            return NextResponse.json(
                { success: false, error: 'ticketId is required' },
                { status: 400 }
            );
        }

        const comments = await Comment.find({ ticketId })
            .populate('author', 'name email role')
            .sort({ createdAt: 1 }); // Chronological order

        return NextResponse.json({ success: true, comments }, { status: 200 });
    } catch (error: any) {
        console.error('Error fetching comments:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to fetch comments' },
            { status: 500 }
        );
    }
}

// POST /api/comments - Add a comment to a ticket
export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { ticketId, author, message } = body;

        // Validation
        if (!ticketId || !author || !message) {
            return NextResponse.json(
                { success: false, error: 'ticketId, author, and message are required' },
                { status: 400 }
            );
        }

        // Verify ticket exists
        const ticket = await Ticket.findById(ticketId).populate('createdBy', 'email');
        if (!ticket) {
            return NextResponse.json(
                { success: false, error: 'Ticket not found' },
                { status: 404 }
            );
        }

        // Verify user exists
        const user = await User.findById(author);
        if (!user) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 404 }
            );
        }

        // Create comment
        const comment = await Comment.create({
            ticketId,
            author,
            message,
        });

        const populatedComment = await Comment.findById(comment._id).populate('author', 'name email role');

        // Send email notification to ticket creator (if comment is from agent)
        if (user.role === 'agent' && ticket.createdBy) {
            try {
                const clientEmail = (ticket.createdBy as any).email || ticket.email;
                await sendEmail(
                    clientEmail,
                    'New Response on Your Ticket - HelpDeskPro',
                    ticketResponseEmail(ticket.title, ticket._id.toString(), message, user.name || 'Support Agent')
                );
            } catch (emailError) {
                console.error('Failed to send email:', emailError);
            }
        }

        return NextResponse.json({ success: true, comment: populatedComment }, { status: 201 });
    } catch (error: any) {
        console.error('Error creating comment:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to create comment' },
            { status: 500 }
        );
    }
}
