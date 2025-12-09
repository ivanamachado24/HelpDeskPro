import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

export const sendEmail = async (to: string, subject: string, html: string) => {
    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM || '"HelpDeskPro" <noreply@helpdeskpro.com>',
            to,
            subject,
            html,
        });
        console.log('Message sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};

/**
 * Email template for ticket creation
 */
export function ticketCreatedEmail(ticketTitle: string, ticketId: string) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4F46E5;">Ticket Created Successfully</h2>
      <p>Your support ticket has been created:</p>
      <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Title:</strong> ${ticketTitle}</p>
        <p><strong>Ticket ID:</strong> ${ticketId}</p>
      </div>
      <p>Our team will review your ticket and respond as soon as possible.</p>
      <p style="color: #6B7280; font-size: 14px;">Thank you for contacting HelpDeskPro Support.</p>
    </div>
  `;
}

/**
 * Email template for new comment/response
 */
export function ticketResponseEmail(ticketTitle: string, ticketId: string, message: string, authorName: string) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4F46E5;">New Response on Your Ticket</h2>
      <p>A new response has been added to your ticket:</p>
      <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Title:</strong> ${ticketTitle}</p>
        <p><strong>Ticket ID:</strong> ${ticketId}</p>
        <p><strong>From:</strong> ${authorName}</p>
      </div>
      <div style="background: #FFFFFF; border-left: 4px solid #4F46E5; padding: 15px; margin: 20px 0;">
        <p>${message}</p>
      </div>
      <p style="color: #6B7280; font-size: 14px;">Thank you for using HelpDeskPro Support.</p>
    </div>
  `;
}

/**
 * Email template for ticket closure
 */
export function ticketClosedEmail(ticketTitle: string, ticketId: string) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10B981;">Ticket Closed</h2>
      <p>Your support ticket has been closed:</p>
      <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Title:</strong> ${ticketTitle}</p>
        <p><strong>Ticket ID:</strong> ${ticketId}</p>
      </div>
      <p>If you need further assistance, please feel free to create a new ticket.</p>
      <p style="color: #6B7280; font-size: 14px;">Thank you for using HelpDeskPro Support.</p>
    </div>
  `;
}

/**
 * Email template for agent reminder (unanswered tickets)
 */
export function agentReminderEmail(tickets: Array<{ id: string; title: string; createdAt: Date }>) {
    const ticketList = tickets
        .map(
            (t) => `
    <li style="margin: 10px 0;">
      <strong>${t.title}</strong> (ID: ${t.id}) - Created: ${new Date(t.createdAt).toLocaleDateString()}
    </li>
  `
        )
        .join('');

    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #EF4444;">Reminder: Unanswered Tickets</h2>
      <p>The following tickets have not received a response:</p>
      <ul style="background: #FEF2F2; padding: 20px; border-radius: 8px; border-left: 4px solid #EF4444;">
        ${ticketList}
      </ul>
      <p>Please review and respond to these tickets as soon as possible.</p>
      <p style="color: #6B7280; font-size: 14px;">HelpDeskPro System</p>
    </div>
  `;
}
