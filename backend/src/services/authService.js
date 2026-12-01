import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { createAccessToken } from './authTokenService.js'

function normalizeEmail(email) {
    if (typeof email !== 'string') {
        return ''
    }

    return email.trim().toLowerCase()
}

export async function loginUser(email, password) {
    const normalizedEmail = normalizeEmail(email)

    if (
        normalizedEmail === '' ||
        typeof password !== 'string' ||
        password === ''
    ) {
        return null
    }

    const user = await User.findOne({
        email: normalizedEmail,
        active: true,
    })
        .select('+passwordHash')
        .populate('clientId', 'name code')
        .lean()

    if (!user || !user.clientId) {
        return null
    }

    const passwordMatches = await bcrypt.compare(
        password,
        user.passwordHash,
    )

    if (!passwordMatches) {
        return null
    }

    const userId = user._id.toString()
    const clientId = user.clientId._id.toString()

    const accessToken = createAccessToken({
        id: userId,
        clientId: clientId,
        role: user.role,
    })

    return {
        accessToken: accessToken,
        user: {
            id: userId,
            email: user.email,
            role: user.role,
            client: {
                id: clientId,
                name: user.clientId.name,
                code: user.clientId.code,
            },
        },
    }
}