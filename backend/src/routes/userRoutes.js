import express from 'express'
import { authenticateUser } from '../middleware/authentication.js'
import { requireAdmin } from '../middleware/authorization.js'
import {
    createClientUser,
    listClientUsers,
    updateClientUser,
    UserEmailConflictError,
    UserValidationError,
} from '../services/userService.js'

export const userRouter = express.Router()

userRouter.use(authenticateUser)
userRouter.use(requireAdmin)

userRouter.get('/', async function getUsers(request, response) {
    const users = await listClientUsers(request.clientId)
    response.json({ users: users })
})

userRouter.post('/', async function postUser(request, response) {
    try {
        const user = await createClientUser(
            request.clientId,
            request.body,
        )

        response.status(201).json({ user: user })
    } catch (error) {
        if (error instanceof UserValidationError) {
            return response.status(400).json({ error: error.message })
        }

        if (error instanceof UserEmailConflictError) {
            return response.status(409).json({ error: error.message })
        }

        throw error
    }
})

userRouter.patch(
    '/:userId',
    async function patchUser(request, response) {
        try {
            const user = await updateClientUser(
                request.clientId,
                request.params.userId,
                request.body,
            )

            if (!user) {
                return response.status(404).json({
                    error: 'Vartotojas nerastas',
                })
            }

            response.json({ user: user })
        } catch (error) {
            if (error instanceof UserValidationError) {
                return response.status(400).json({
                    error: error.message,
                })
            }

            throw error
        }
    },
)
