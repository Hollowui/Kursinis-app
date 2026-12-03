import mongoose from 'mongoose'

const budgetSchema = new mongoose.Schema(
    {
        clientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Client',
            required: true,
            index: true,
        },
        month: {
            type: String,
            required: true,
            match: /^\d{4}-(0[1-9]|1[0-2])$/,
        },
        category: {
            type: String,
            required: true,
            trim: true,
        },
        categoryKey: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        limitCents: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: 'Biudžeto limitas turi būti sveikas centų skaičius',
            },
        },
    },
    {
        timestamps: true,
    },
)

budgetSchema.index(
    {
        clientId: 1,
        month: 1,
        categoryKey: 1,
    },
    {
        unique: true,
    },
)

export const Budget = mongoose.model('Budget', budgetSchema)
