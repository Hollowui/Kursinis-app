import express from 'express'
import {
    EmailAlreadyRegisteredError,
    loginUser,
    RegistrationValidationError,
    registerUser,
} from '../services/authService.js'

export const authRouter = express.Router()

authRouter.post(
    '/login',
    async function login(request, response) {
        const result = await loginUser(
            request.body.email,
            request.body.password,
        )

        if (!result) {
            return response.status(401).json({
                error: 'Neteisingas el. paštas arba slaptažodis',
            })
        }

        response.json(result)
    },
)

authRouter.post(
    '/register',
    async function register(request, response) {
        try {
            const result = await registerUser(request.body)
            response.status(201).json(result)
        } catch (error) {
            if (error instanceof RegistrationValidationError) {
                return response.status(400).json({
                    error: error.message,
                })
            }

            if (error instanceof EmailAlreadyRegisteredError) {
                return response.status(409).json({
                    error: error.message,
                })
            }

            throw error
        }
    },
)
