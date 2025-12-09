import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/models/Ticket';
import User from '@/models/User';
import { sendEmail, ticketCreatedEmail } from '@/lib/email';

// GET /api/tickets - List tickets (filtered by role)
export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');
        const role = searchParams.get('role');
        const status = searchParams.get('status');
        const priority = searchParams.get('priority');

        // Build query based on role
        let query: any = {};

        if (role === 'client' && userId) {
            // Clients can only see their own tickets
            query.createdBy = userId;
        }
        // Agents can see all tickets (no filter on createdBy)

        // Apply additional filters
        if (status) {
            query.status = status;
        }
        if (priority) {
            query.priority = priority;
        }

        const tickets = await Ticket.find(query)
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email')
            .sort({ createdAt: -1 });

        return NextResponse.json({ success: true, tickets }, { status: 200 });
    } catch (error: any) {
        console.error('Error fetching tickets:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to fetch tickets' },
            { status: 500 }
        );
    }
}

// POST /api/tickets - Create a new ticket
export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { title, description, name, email, priority, createdBy } = body;

        // Validation
        if (!title || !description || !createdBy) {
            return NextResponse.json(
                { success: false, error: 'Title, description, and createdBy are required' },
                { status: 400 }
            );
        }

        // Verify user exists
        const user = await User.findById(createdBy);
        if (!user) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 404 }
            );
        }

        // Create ticket
        const ticket = await Ticket.create({
            title,
            description,
            name: name || user.name,
            email: email || user.email,
            priority: priority || 'medium',
            createdBy,
            status: 'open',
        });

        // Send email notification
        try {
            await sendEmail(
                ticket.email,
                'Ticket Created - HelpDeskPro',
                ticketCreatedEmail(ticket.title, ticket._id.toString())
            );
        } catch (emailError) {
            console.error('Failed to send email:', emailError);
            // Don't fail the request if email fails
        }

        return NextResponse.json({ success: true, ticket }, { status: 201 });
    } catch (error: any) {
        console.error('Error creating ticket:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to create ticket' },
            { status: 500 }
        );
    }
}
