import { randomUUID } from 'node:crypto'
import {
    deleteBudgetRecord,
    findBudgets,
    upsertBudgetRecord,
} from '../data/budgetRepository.js'
import { findTransactions } from '../data/repository.js'

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

export class BudgetValidationError extends Error {}

function validateMonth(month) {
    if (typeof month !== 'string' || !MONTH_PATTERN.test(month)) {
        throw new BudgetValidationError(
            'Mėnuo turi būti YYYY-MM formato',
        )
    }

    return month
}

export async function listBudgets(clientId, month) {
    const normalizedClientId = clientId.toString()
    const validMonth = validateMonth(month)
    const budgets = await findBudgets(normalizedClientId, validMonth)
    const transactions = await findTransactions(normalizedClientId)
    const today = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Europe/Vilnius',
    }).format(new Date())

    return budgets.map(function addSpending(budget) {
        const spentCents = transactions
            .filter(function includeExpense(transaction) {
                return transaction.type === 'expense' &&
                    transaction.date.slice(0, 7) === validMonth &&
                    transaction.date.slice(0, 10) <= today &&
                    transaction.category.trim().toLowerCase() ===
                        budget.categoryKey
            })
            .reduce(function sumExpense(total, transaction) {
                return total + transaction.amountCents
            }, 0)

        return {
            id: budget.id,
            month: budget.month,
            category: budget.category,
            limitCents: budget.limitCents,
            spentCents: spentCents,
            remainingCents: budget.limitCents - spentCents,
        }
    })
}

export async function setBudget(clientId, input) {
    const month = validateMonth(input.month)
    let category = ''

    if (typeof input.category === 'string') {
        category = input.category.trim()
    }

    if (category === '' || category.length > 100) {
        throw new BudgetValidationError(
            'Kategorija yra privaloma ir negali viršyti 100 simbolių',
        )
    }

    if (!Number.isInteger(input.limitCents) || input.limitCents <= 0) {
        throw new BudgetValidationError(
            'Biudžeto limitas turi būti teigiamas sveikas centų skaičius',
        )
    }

    const budget = await upsertBudgetRecord({
        id: randomUUID(),
        clientId: clientId.toString(),
        month: month,
        category: category,
        categoryKey: category.toLowerCase(),
        limitCents: input.limitCents,
    })

    return {
        id: budget.id,
        month: budget.month,
        category: budget.category,
        limitCents: budget.limitCents,
    }
}

export async function deleteBudget(clientId, budgetId) {
    return deleteBudgetRecord(clientId.toString(), budgetId)
}
