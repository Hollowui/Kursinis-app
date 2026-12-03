import express from 'express'
import { authenticateUser } from '../middleware/authentication.js'
import {
    getMonthlyReport,
    ReportValidationError,
} from '../services/reportService.js'

export const reportRouter = express.Router()

reportRouter.use(authenticateUser)

reportRouter.get(
    '/monthly',
    async function getReport(request, response) {
        try {
            const report = await getMonthlyReport(
                request.clientId,
                request.query.month,
            )

            response.json({ report: report })
        } catch (error) {
            if (error instanceof ReportValidationError) {
                return response.status(400).json({
                    error: error.message,
                })
            }

            throw error
        }
    },
)
