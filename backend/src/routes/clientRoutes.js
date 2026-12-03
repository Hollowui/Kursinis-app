import express from 'express'
import { authenticateUser } from '../middleware/authentication.js'
import { requireAdmin } from '../middleware/authorization.js'
import {
    ClientSettingsValidationError,
    getClientSettings,
    updateClientSettings,
} from '../services/clientSettingsService.js'

export const clientRouter = express.Router()

clientRouter.use(authenticateUser)

clientRouter.get('/settings', async function getSettings(request, response) {
    const settings = await getClientSettings(request.clientId)

    if (!settings) {
        return response.status(404).json({
            error: 'Klientas nerastas',
        })
    }

    response.json({ settings: settings })
})

clientRouter.patch(
    '/settings',
    requireAdmin,
    async function patchSettings(request, response) {
        try {
            const settings = await updateClientSettings(
                request.clientId,
                request.body,
            )

            if (!settings) {
                return response.status(404).json({
                    error: 'Klientas nerastas',
                })
            }

            response.json({ settings: settings })
        } catch (error) {
            if (error instanceof ClientSettingsValidationError) {
                return response.status(400).json({
                    error: error.message,
                })
            }

            throw error
        }
    },
)
