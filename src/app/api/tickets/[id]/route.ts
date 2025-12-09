import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/models/Ticket';
import User from '@/models/User';
import { sendEmail, ticketClosedEmail } from '@/lib/email';

// GET /api/tickets/[id] - Get a single ticket
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;

        const ticket = await Ticket.findById(id)
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email');

        if (!ticket) {
            return NextResponse.json(
                { success: false, error: 'Ticket not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, ticket }, { status: 200 });
    } catch (error: any) {
        console.error('Error fetching ticket:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to fetch ticket' },
            { status: 500 }
        );
    }
}

// PUT /api/tickets/[id] - Update a ticket
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;

        const body = await request.json();
        const { status, priority, assignedTo, userRole } = body;

        // Only agents can update tickets
        if (userRole !== 'agent') {
            return NextResponse.json(
                { success: false, error: 'Only agents can update tickets' },
                { status: 403 }
            );
        }

        const ticket = await Ticket.findById(id);
        if (!ticket) {
            return NextResponse.json(
                { success: false, error: 'Ticket not found' },
                { status: 404 }
            );
        }

        // Update fields
        if (status) ticket.status = status;
        if (priority) ticket.priority = priority;
        if (assignedTo) ticket.assignedTo = assignedTo;

        await ticket.save();

        // Send email if ticket is closed
        if (status === 'closed') {
            try {
                await sendEmail(
                    ticket.email,
                    'Ticket Closed - HelpDeskPro',
                    ticketClosedEmail(ticket.title, ticket._id.toString())
                );
            } catch (emailError) {
                console.error('Failed to send email:', emailError);
            }
        }

        const updatedTicket = await Ticket.findById(id)
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email');

        return NextResponse.json({ success: true, ticket: updatedTicket }, { status: 200 });
    } catch (error: any) {
        console.error('Error updating ticket:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to update ticket' },
            { status: 500 }
        );
    }
}

// DELETE /api/tickets/[id] - Delete a ticket (optional)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;

        const ticket = await Ticket.findByIdAndDelete(id);

        if (!ticket) {
            return NextResponse.json(
                { success: false, error: 'Ticket not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, message: 'Ticket deleted' }, { status: 200 });
    } catch (error: any) {
        console.error('Error deleting ticket:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to delete ticket' },
            { status: 500 }
        );
    }
}
