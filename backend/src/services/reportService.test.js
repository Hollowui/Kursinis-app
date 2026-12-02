import { beforeEach, describe, expect, test } from 'vitest'
import {
    CLIENT_A_ID,
    CLIENT_B_ID,
    resetStore,
} from '../data/store.js'
import { getMonthlyReport } from './reportService.js'

describe('mėnesio ataskaita', function () {
    beforeEach(function () {
        resetStore()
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
