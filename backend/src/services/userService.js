import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { User } from '../models/User.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ALLOWED_ROLES = ['admin', 'member', 'viewer']

export class UserValidationError extends Error {}
export class UserEmailConflictError extends Error {}

function serializeUser(user) {
    return {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        active: user.active,
    }
}

function normalizeEmail(email) {
    if (typeof email !== 'string') {
        return ''
    }

    return email.trim().toLowerCase()
}

function validateNewUser(input) {
    const email = normalizeEmail(input.email)
    let password = ''

    if (typeof input.password === 'string') {
        password = input.password
    }

    const role = input.role || 'member'

    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
        throw new UserValidationError(
            'Įveskite tinkamą el. pašto adresą',
        )
    }

    if (password.length < 8 || password.length > 72) {
        throw new UserValidationError(
            'Slaptažodis turi būti 8–72 simbolių',
        )
    }

    if (!ALLOWED_ROLES.includes(role)) {
        throw new UserValidationError('Pasirinkta netinkama rolė')
    }

    return {
        email: email,
        password: password,
        role: role,
    }
}

export async function listClientUsers(clientId) {
    const users = await User.find({ clientId: clientId })
        .sort({ createdAt: 1 })
        .lean()

    return users.map(serializeUser)
}

export async function createClientUser(clientId, input) {
    const userData = validateNewUser(input || {})
    const existingUser = await User.exists({ email: userData.email })

    if (existingUser) {
        throw new UserEmailConflictError(
            'Šis el. paštas jau užregistruotas',
        )
    }

    const passwordHash = await bcrypt.hash(userData.password, 10)

    try {
        const user = await User.create({
            clientId: clientId,
            email: userData.email,
            passwordHash: passwordHash,
            role: userData.role,
            active: true,
        })

        return serializeUser(user)
    } catch (error) {
        if (error && error.code === 11000) {
            throw new UserEmailConflictError(
                'Šis el. paštas jau užregistruotas',
            )
        }

        throw error
    }
}

export async function updateClientUser(clientId, userId, input) {
    if (!mongoose.isValidObjectId(userId)) {
        return null
    }

    const changes = {}

    if (input.role !== undefined) {
        if (!ALLOWED_ROLES.includes(input.role)) {
            throw new UserValidationError('Pasirinkta netinkama rolė')
        }

        changes.role = input.role
    }

    if (input.active !== undefined) {
        if (typeof input.active !== 'boolean') {
            throw new UserValidationError(
                'Aktyvumo reikšmė turi būti true arba false',
            )
        }

        changes.active = input.active
    }

    if (Object.keys(changes).length === 0) {
        throw new UserValidationError(
            'Nurodykite rolę arba aktyvumo reikšmę',
        )
    }

    const currentUser = await User.findOne({
        _id: userId,
        clientId: clientId,
    }).lean()

    if (!currentUser) {
        return null
    }

    const removesAdminRole = changes.role !== undefined &&
        changes.role !== 'admin'
    const disablesUser = changes.active === false
    const removesActiveAdmin = currentUser.role === 'admin' &&
        currentUser.active &&
        (removesAdminRole || disablesUser)

    if (removesActiveAdmin) {
        const otherAdminCount = await User.countDocuments({
            _id: { $ne: userId },
            clientId: clientId,
            role: 'admin',
            active: true,
        })

        if (otherAdminCount === 0) {
            throw new UserValidationError(
                'Organizacijoje turi likti bent vienas aktyvus administratorius',
            )
        }
    }

    const updatedUser = await User.findOneAndUpdate(
        {
            _id: userId,
            clientId: clientId,
        },
        changes,
        {
            new: true,
            runValidators: true,
        },
    ).lean()

    if (!updatedUser) {
        return null
    }

    return serializeUser(updatedUser)
}
