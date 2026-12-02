import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
    {
        clientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Client',
            required: true,
            index: true,
        },
        email: {
            type: String,
            required: [
                true,
                'El. paštas yra privalomas',
            ],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: [
                254,
                'El. paštas yra per ilgas',
            ],
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                'El. pašto formatas yra netinkamas',
            ],
        },
        passwordHash: {
            type: String,
            required: true,
            select: false,
        },
        role: {
            type: String,
            enum: ['admin', 'member', 'viewer'],
            required: true,
        },
        active: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    },
)

export const User = mongoose.model('User', userSchema)
