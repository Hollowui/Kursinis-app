import { beforeEach, describe, expect, test } from 'vitest'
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

describe('mėnesio biudžetai', function () {
    beforeEach(function () {
        resetStore()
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
