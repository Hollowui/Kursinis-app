import express from 'express'
import { loginUser } from '../services/authService.js'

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