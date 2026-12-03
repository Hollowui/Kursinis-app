import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { Client } from '../models/Client.js'
import { User } from '../models/User.js'
import { createAccessToken } from './authTokenService.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class RegistrationValidationError extends Error {}
export class EmailAlreadyRegisteredError extends Error {}

function normalizeEmail(email) {
    if (typeof email !== 'string') {
        return ''
    }

    return email.trim().toLowerCase()
}

function createClientCode(organizationName) {
    const simpleName = organizationName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    const codeStart = simpleName || 'organization'

    return codeStart + '-' + randomUUID().slice(0, 8)
}

function validateRegistrationInput(input) {
    let organizationName = ''

    if (typeof input.organizationName === 'string') {
        organizationName = input.organizationName.trim()
    }

    const email = normalizeEmail(input.email)
    let password = ''

    if (typeof input.password === 'string') {
        password = input.password
    }

    if (organizationName.length < 2 || organizationName.length > 100) {
        throw new RegistrationValidationError(
            'Organizacijos pavadinimas turi būti 2–100 simbolių',
        )
    }

    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
        throw new RegistrationValidationError(
            'Įveskite tinkamą el. pašto adresą',
        )
    }

    if (password.length < 8 || password.length > 72) {
        throw new RegistrationValidationError(
            'Slaptažodis turi būti 8–72 simbolių',
        )
    }

    return {
        organizationName: organizationName,
        email: email,
        password: password,
    }
}

function createSession(user, client) {
    const userId = user._id.toString()
    const clientId = client._id.toString()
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
                name: client.name,
                code: client.code,
            },
        },
    }
}

export async function registerUser(input) {
    const registration = validateRegistrationInput(input || {})
    const existingUser = await User.exists({
        email: registration.email,
    })

    if (existingUser) {
        throw new EmailAlreadyRegisteredError(
            'Šis el. paštas jau užregistruotas',
        )
    }

    const client = await Client.create({
        name: registration.organizationName,
        code: createClientCode(registration.organizationName),
    })

    try {
        const passwordHash = await bcrypt.hash(
            registration.password,
            10,
        )
        const user = await User.create({
            clientId: client._id,
            email: registration.email,
            passwordHash: passwordHash,
            role: 'admin',
            active: true,
        })

        return createSession(user, client)
    } catch (error) {
        await Client.deleteOne({ _id: client._id })

        if (error && error.code === 11000) {
            throw new EmailAlreadyRegisteredError(
                'Šis el. paštas jau užregistruotas',
            )
        }

        throw error
    }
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

    return createSession(user, user.clientId)
}
