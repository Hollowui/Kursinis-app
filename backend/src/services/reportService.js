import { findTransactions } from '../data/repository.js'

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

export class ReportValidationError extends Error {}

export async function getMonthlyReport(clientId, month) {
    if (typeof month !== 'string' || !MONTH_PATTERN.test(month)) {
        throw new ReportValidationError(
            'Mėnuo turi būti YYYY-MM formato',
        )
    }

    const transactions = await findTransactions(clientId.toString())
    const today = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Europe/Vilnius',
    }).format(new Date())
    const monthlyTransactions = transactions.filter(
        function includeTransaction(transaction) {
            return transaction.date.slice(0, 7) === month
        },
    )
    let incomeCents = 0
    let expenseCents = 0
    let futureIncomeCents = 0
    let futureExpenseCents = 0
    let futureTransactionCount = 0
    const categoryTotals = {}

    monthlyTransactions.forEach(function countTransaction(transaction) {
        if (transaction.date.slice(0, 10) > today) {
            futureTransactionCount += 1
            if (transaction.type === 'income') {
                futureIncomeCents += transaction.amountCents
            } else {
                futureExpenseCents += transaction.amountCents
            }
            return
        }

        if (transaction.type === 'income') {
            incomeCents += transaction.amountCents
            return
        }

        expenseCents += transaction.amountCents
        const category = transaction.category
        categoryTotals[category] =
            (categoryTotals[category] || 0) + transaction.amountCents
    })

    const expensesByCategory = Object.entries(categoryTotals)
        .map(function createCategorySummary(entry) {
            return {
                category: entry[0],
                amountCents: entry[1],
            }
        })
        .sort(function sortLargestFirst(first, second) {
            return second.amountCents - first.amountCents
        })

    return {
        month: month,
        incomeCents: incomeCents,
        expenseCents: expenseCents,
        balanceCents: incomeCents - expenseCents,
        transactionCount: monthlyTransactions.length - futureTransactionCount,
        futureIncomeCents: futureIncomeCents,
        futureExpenseCents: futureExpenseCents,
        futureTransactionCount: futureTransactionCount,
        expensesByCategory: expensesByCategory,
    }
}
