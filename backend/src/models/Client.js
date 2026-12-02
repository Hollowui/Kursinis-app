import mongoose from 'mongoose'

const clientSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        code: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        settings: {
            allowedRecurringFrequencies: {
                type: [String],
                enum: ['weekly', 'monthly', 'yearly'],
                default: ['weekly', 'monthly', 'yearly'],
            },
        },
    },
    {
        timestamps: true,
    },
)

export const Client = mongoose.model('Client', clientSchema)
