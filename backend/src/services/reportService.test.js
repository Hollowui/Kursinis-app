import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createTransaction } from './transactionService.js'
import {
    CLIENT_A_ID,
    CLIENT_B_ID,
    resetStore,
} from '../data/store.js'
import { getMonthlyReport } from './reportService.js'

describe('Modulių integraciniai atmintyje: mėnesio ataskaita', function () {
    beforeEach(function () {
        vi.useFakeTimers()
        vi.setSystemTime(new Date('2026-12-03T12:00:00Z'))
        resetStore()
    })

    afterEach(function () {
        vi.useRealTimers()
    })

    test('atskiria šiandienos ir būsimas operacijas', async function () {
        await createTransaction(CLIENT_A_ID, {
            type: 'income', amountCents: 10000,
            category: 'Atlyginimas', date: '2026-12-03',
        })
        await createTransaction(CLIENT_A_ID, {
            type: 'expense', amountCents: 2500,
            category: 'Maistas', date: '2026-12-04',
        })
        await createTransaction(CLIENT_A_ID, {
            type: 'income', amountCents: 5000,
            category: 'Premija', date: '2026-12-10',
        })
        const report = await getMonthlyReport(CLIENT_A_ID, '2026-12')
        expect(report.incomeCents).toBe(10000)
        expect(report.expenseCents).toBe(0)
        expect(report.balanceCents).toBe(10000)
        expect(report.transactionCount).toBe(1)
        expect(report.expensesByCategory).toEqual([])
        expect(report.futureIncomeCents).toBe(5000)
        expect(report.futureExpenseCents).toBe(2500)
        expect(report.futureTransactionCount).toBe(2)
    })

    test('apskaičiuoja kliento mėnesio suvestinę', async function () {
        const report = await getMonthlyReport(
            CLIENT_A_ID,
            '2026-11',
        )

        expect(report.incomeCents).toBe(0)
        expect(report.expenseCents).toBe(4500)
        expect(report.balanceCents).toBe(-4500)
        expect(report.transactionCount).toBe(1)
        expect(report.expensesByCategory).toEqual([
            {
                category: 'Maistas',
                amountCents: 4500,
            },
        ])
    })

    test('neįtraukia kito kliento operacijų', async function () {
        const report = await getMonthlyReport(
            CLIENT_B_ID,
            '2026-11',
        )

        expect(report.expenseCents).toBe(2500)
        expect(report.expensesByCategory[0].category).toBe('Transportas')
    })
})
