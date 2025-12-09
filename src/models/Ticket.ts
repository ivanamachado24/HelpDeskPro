import mongoose, { Schema, Document } from 'mongoose';

export interface ITicket extends Document {
    title: string;
    description: string;
    name: string;
    createdBy: mongoose.Types.ObjectId; // Reference to User (client)
    assignedTo?: mongoose.Types.ObjectId; // Reference to User (agent)
    status: 'open' | 'in_progress' | 'resolved' | 'closed';
    email: string;
    priority: 'low' | 'medium' | 'high';
    createdAt: Date;
    updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        name: { type: String, required: true },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
        status: {
            type: String,
            enum: ['open', 'in_progress', 'resolved', 'closed'],
            default: 'open'
        },
        email: { type: String, required: true },
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium'
        },
    },
    { timestamps: true }
);

export default mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema);
