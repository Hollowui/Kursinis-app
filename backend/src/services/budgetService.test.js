import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createTransaction } from './transactionService.js'
import {
    CLIENT_A_ID,
    CLIENT_B_ID,
    resetStore,
} from '../data/store.js'
import {
    BudgetValidationError,
    listBudgets,
    setBudget,
} from './budgetService.js'

describe('Modulių integraciniai atmintyje: mėnesio biudžetai', function () {
    beforeEach(function () {
        vi.useFakeTimers()
        vi.setSystemTime(new Date('2026-12-03T12:00:00Z'))
        resetStore()
    })

    afterEach(function () {
        vi.useRealTimers()
    })

    test('įtraukia šiandienos išlaidas, bet ne būsimas', async function () {
        await setBudget(CLIENT_A_ID, {
            month: '2026-12',
            category: 'Maistas',
            limitCents: 10000,
        })

        await createTransaction(CLIENT_A_ID, {
            type: 'expense',
            amountCents: 1500,
            category: 'Maistas',
            date: '2026-12-02',
        })
        await createTransaction(CLIENT_A_ID, {
            type: 'expense',
            amountCents: 2000,
            category: 'Maistas',
            date: '2026-12-03',
        })
        await createTransaction(CLIENT_A_ID, {
            type: 'expense',
            amountCents: 8000,
            category: 'Maistas',
            date: '2026-12-04',
        })

        const budgets = await listBudgets(CLIENT_A_ID, '2026-12')

        expect(budgets[0].spentCents).toBe(3500)
        expect(budgets[0].remainingCents).toBe(6500)

        vi.setSystemTime(new Date('2026-12-03T22:30:00Z'))
        const nextDayBudgets = await listBudgets(CLIENT_A_ID, '2026-12')

        expect(nextDayBudgets[0].spentCents).toBe(11500)
        expect(nextDayBudgets[0].remainingCents).toBe(-1500)
    })

    test('būsimo mėnesio išlaidos dar nenaudoja biudžeto', async function () {
        await setBudget(CLIENT_A_ID, {
            month: '2027-01',
            category: 'Maistas',
            limitCents: 10000,
        })
        await createTransaction(CLIENT_A_ID, {
            type: 'expense',
            amountCents: 2500,
            category: 'Maistas',
            date: '2027-01-01',
        })

        const budgets = await listBudgets(CLIENT_A_ID, '2027-01')

        expect(budgets[0].spentCents).toBe(0)
        expect(budgets[0].remainingCents).toBe(10000)
    })

    test('apskaičiuoja kategorijos išlaidas ir likutį', async function () {
        await setBudget(CLIENT_A_ID, {
            month: '2026-11',
            category: 'Maistas',
            limitCents: 10000,
        })

        const budgets = await listBudgets(CLIENT_A_ID, '2026-11')

        expect(budgets).toEqual([
            {
                id: expect.any(String),
                month: '2026-11',
                category: 'Maistas',
                limitCents: 10000,
                spentCents: 4500,
                remainingCents: 5500,
            },
        ])
    })

    test('atskiria skirtingų klientų biudžetus', async function () {
        await setBudget(CLIENT_A_ID, {
            month: '2026-11',
            category: 'Maistas',
            limitCents: 10000,
        })

        const clientBBudgets = await listBudgets(
            CLIENT_B_ID,
            '2026-11',
        )

        expect(clientBBudgets).toEqual([])
    })

    test('atmeta netinkamą mėnesį', async function () {
        await expect(listBudgets(
            CLIENT_A_ID,
            '2026-13',
        )).rejects.toBeInstanceOf(BudgetValidationError)
    })
})
