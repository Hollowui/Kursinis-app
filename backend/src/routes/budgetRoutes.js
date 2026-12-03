import express from 'express'
import { authenticateUser } from '../middleware/authentication.js'
import { requireFinancialEditor } from '../middleware/authorization.js'
import {
    BudgetValidationError,
    deleteBudget,
    listBudgets,
    setBudget,
} from '../services/budgetService.js'

export const budgetRouter = express.Router()

budgetRouter.use(authenticateUser)

budgetRouter.get('/', async function getBudgets(request, response) {
    try {
        const budgets = await listBudgets(
            request.clientId,
            request.query.month,
        )

        response.json({ budgets: budgets })
    } catch (error) {
        if (error instanceof BudgetValidationError) {
            return response.status(400).json({ error: error.message })
        }

        throw error
    }
})

budgetRouter.put(
    '/',
    requireFinancialEditor,
    async function putBudget(request, response) {
        try {
            const budget = await setBudget(
                request.clientId,
                request.body,
            )

            response.json({ budget: budget })
        } catch (error) {
            if (error instanceof BudgetValidationError) {
                return response.status(400).json({
                    error: error.message,
                })
            }

            throw error
        }
    },
)

budgetRouter.delete(
    '/:budgetId',
    requireFinancialEditor,
    async function removeBudget(request, response) {
        const deleted = await deleteBudget(
            request.clientId,
            request.params.budgetId,
        )

        if (!deleted) {
            return response.status(404).json({
                error: 'Biudžetas nerastas',
            })
        }

        response.status(204).send()
    },
)
