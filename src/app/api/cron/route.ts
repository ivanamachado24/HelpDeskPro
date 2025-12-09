import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/models/Ticket';
import Comment from '@/models/Comment';
import User from '@/models/User';
import { sendEmail, agentReminderEmail } from '@/lib/email';

/**
 * Cron job to check for unanswered tickets and send reminders to agents
 * This endpoint should be called periodically (e.g., daily via a cron service)
 */
export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        // Find tickets that are open or in_progress and haven't been updated in 24 hours
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const unansweredTickets = await Ticket.find({
            status: { $in: ['open', 'in_progress'] },
            updatedAt: { $lt: twentyFourHoursAgo },
        }).select('_id title createdAt');

        if (unansweredTickets.length === 0) {
            return NextResponse.json(
                { success: true, message: 'No unanswered tickets found' },
                { status: 200 }
            );
        }

        // Get all agents
        const agents = await User.find({ role: 'agent' }).select('email');

        if (agents.length === 0) {
            return NextResponse.json(
                { success: true, message: 'No agents found to notify' },
                { status: 200 }
            );
        }

        // Prepare ticket data for email
        const ticketData = unansweredTickets.map((ticket) => ({
            id: ticket._id.toString(),
            title: ticket.title,
            createdAt: ticket.createdAt,
        }));

        // Send reminder emails to all agents
        const emailPromises = agents.map((agent) =>
            sendEmail(
                agent.email,
                'Reminder: Unanswered Tickets - HelpDeskPro',
                agentReminderEmail(ticketData)
            )
        );

        await Promise.allSettled(emailPromises);

        return NextResponse.json(
            {
                success: true,
                message: `Sent reminders for ${unansweredTickets.length} unanswered tickets to ${agents.length} agents`,
                ticketCount: unansweredTickets.length,
                agentCount: agents.length,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Error in cron job:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Cron job failed' },
            { status: 500 }
        );
    }
}
