import request from 'supertest'
import { beforeEach, describe, expect, test } from 'vitest'
import { app } from './app.js'
import { createAccessToken } from './services/authTokenService.js'
import {
    CLIENT_A_ID,
    CLIENT_B_ID,
    resetStore,
} from './data/store.js'

const TEST_JWT_SECRET =
    'test-only-secret-with-more-than-32-characters'
const ADMIN_USER_ID = '000000000000000000000010'
const MEMBER_USER_ID = '000000000000000000000012'
const VIEWER_USER_ID = '000000000000000000000011'

function createAuthorization(userId, clientId, role) {
    const token = createAccessToken({
        id: userId,
        clientId: clientId,
        role: role,
    })

    return 'Bearer ' + token
}

describe('API integraciniai: klientų duomenų izoliacija', function () {
    let clientAAdminAuthorization
    let clientAMemberAuthorization
    let clientAViewerAuthorization
    let clientBAdminAuthorization

    beforeEach(function () {
        process.env.JWT_SECRET = TEST_JWT_SECRET
        clientAAdminAuthorization = createAuthorization(
            ADMIN_USER_ID,
            CLIENT_A_ID,
            'admin',
        )
        clientAViewerAuthorization = createAuthorization(
            VIEWER_USER_ID,
            CLIENT_A_ID,
            'viewer',
        )
        clientAMemberAuthorization = createAuthorization(
            MEMBER_USER_ID,
            CLIENT_A_ID,
            'member',
        )
        clientBAdminAuthorization = createAuthorization(
            ADMIN_USER_ID,
            CLIENT_B_ID,
            'admin',
        )
        resetStore()
    })

    test('atmeta užklausą be prisijungimo tokeno', async function () {
        const response = await request(app)
            .get('/api/transactions')
            .expect(401)

        expect(response.body.error).toBe(
            'Trūksta prisijungimo tokeno',
        )
    })

    test('atmeta užklausą su netinkamu tokenu', async function () {
        await request(app)
            .get('/api/transactions')
            .set('authorization', 'Bearer netinkamas-tokenas')
            .expect(401)
    })

    test('registracija atmeta per trumpą slaptažodį', async function () {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                organizationName: 'Nauja organizacija',
                email: 'admin@nauja.lt',
                password: 'trumpas',
            })
            .expect(400)

        expect(response.body.error).toBe(
            'Slaptažodis turi būti 8–72 simbolių',
        )
    })

    test('viewer gali skaityti, bet negali kurti operacijos', async function () {
        await request(app)
            .get('/api/transactions')
            .set('authorization', clientAViewerAuthorization)
            .expect(200)

        const response = await request(app)
            .post('/api/transactions')
            .set('authorization', clientAViewerAuthorization)
            .send({
                type: 'expense',
                amountCents: 1000,
                category: 'Testas',
                date: '2026-11-10',
            })
            .expect(403)

        expect(response.body.error).toBe(
            'Šiam veiksmui reikalinga administratoriaus arba nario rolė',
        )
    })

    test('member valdo finansus, bet ne organizaciją', async function () {
        await request(app)
            .post('/api/transactions')
            .set('authorization', clientAMemberAuthorization)
            .send({
                type: 'expense',
                amountCents: 1000,
                category: 'Testas',
                date: '2026-11-10',
            })
            .expect(201)

        await request(app)
            .put('/api/budgets')
            .set('authorization', clientAMemberAuthorization)
            .send({
                month: '2026-11',
                category: 'Maistas',
                limitCents: 20000,
            })
            .expect(200)

        await request(app)
            .patch('/api/client/settings')
            .set('authorization', clientAMemberAuthorization)
            .send({
                allowedRecurringFrequencies: ['monthly'],
            })
            .expect(403)

        await request(app)
            .get('/api/users')
            .set('authorization', clientAMemberAuthorization)
            .expect(403)
    })

    test('viewer gali skaityti biudžetus ir ataskaitas', async function () {
        await request(app)
            .get('/api/budgets?month=2026-11')
            .set('authorization', clientAViewerAuthorization)
            .expect(200)

        const response = await request(app)
            .get('/api/reports/monthly?month=2026-11')
            .set('authorization', clientAViewerAuthorization)
            .expect(200)

        expect(response.body.report.expenseCents).toBe(4500)
    })

    test('klientui grąžina tik jo operacijas', async function () {
        const response = await request(app)
            .get('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .expect(200)

        expect(response.body.transactions.length).toBe(1)
        expect(response.body.transactions[0].clientId).toBe(
            CLIENT_A_ID,
        )
    })

    test('neleidžia klientui pakeisti kito kliento operacijos', async function () {
        await request(app)
            .patch('/api/transactions/transaction-b-1')
            .set('authorization', clientAAdminAuthorization)
            .send({
                amountCents: 999999,
            })
            .expect(404)

        const clientBResponse = await request(app)
            .get('/api/transactions')
            .set('authorization', clientBAdminAuthorization)
            .expect(200)

        expect(
            clientBResponse.body.transactions[0].amountCents,
        ).toBe(2500)
    })

    test('kliento ID ima iš tokeno, o ne užklausos body', async function () {
        const response = await request(app)
            .post('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .send({
                clientId: CLIENT_B_ID,
                type: 'income',
                amountCents: 120000,
                category: 'Atlyginimas',
                description: 'Lapkričio atlyginimas',
                date: '2026-11-10',
            })
            .expect(201)

        expect(response.body.transaction.clientId).toBe(
            CLIENT_A_ID,
        )
    })

    test('įvykdo periodinės operacijos scenarijų per API', async function () {
        const createResponse = await request(app)
            .post('/api/recurring-rules')
            .set('authorization', clientAAdminAuthorization)
            .send({
                type: 'expense',
                amountCents: 1999,
                category: 'Prenumeratos',
                description: 'Muzika',
                frequency: 'monthly',
                startDate: '2026-10-31',
            })
            .expect(201)

        await request(app)
            .post('/api/recurring-rules/generate')
            .set('authorization', clientAAdminAuthorization)
            .send({ throughDate: '2026-11-30' })
            .expect(200)

        const transactionsResponse = await request(app)
            .get('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .expect(200)

        expect(createResponse.body.recurringRule.nextOccurrenceDate)
            .toBe('2026-10-31')
        const recurringTransactions =
            transactionsResponse.body.transactions.filter(
                function (transaction) {
                    return transaction.recurringRuleId ===
                        createResponse.body.recurringRule.id
                },
            )

        const occurrenceDates = recurringTransactions.map(
            function (transaction) {
                return transaction.occurrenceDate
            },
        )

        expect(occurrenceDates).toEqual([
            '2026-11-30',
            '2026-10-31',
        ])
    })

    test('leidžia ištrinti tik savo kliento operaciją', async function () {
        await request(app)
            .delete('/api/transactions/transaction-b-1')
            .set('authorization', clientAAdminAuthorization)
            .expect(404)

        await request(app)
            .delete('/api/transactions/transaction-a-1')
            .set('authorization', clientAAdminAuthorization)
            .expect(204)

        const clientAResponse = await request(app)
            .get('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .expect(200)

        const clientBResponse = await request(app)
            .get('/api/transactions')
            .set('authorization', clientBAdminAuthorization)
            .expect(200)

        expect(clientAResponse.body.transactions.length).toBe(0)
        expect(clientBResponse.body.transactions.length).toBe(1)
    })

    test('masiškai ištrina tik aktyvaus kliento operacijas', async function () {
        const deleteResponse = await request(app)
            .delete('/api/transactions/bulk')
            .set('authorization', clientAAdminAuthorization)
            .send({
                transactionIds: [
                    'transaction-a-1',
                    'transaction-b-1',
                ],
            })
            .expect(200)

        expect(deleteResponse.body.deletedCount).toBe(1)

        const clientAResponse = await request(app)
            .get('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .expect(200)

        const clientBResponse = await request(app)
            .get('/api/transactions')
            .set('authorization', clientBAdminAuthorization)
            .expect(200)

        expect(clientAResponse.body.transactions.length).toBe(0)
        expect(clientBResponse.body.transactions.length).toBe(1)
    })

    test('ištrina visas pasirinktos taisyklės operacijas', async function () {
        const createResponse = await request(app)
            .post('/api/recurring-rules')
            .set('authorization', clientAAdminAuthorization)
            .send({
                type: 'expense',
                amountCents: 1999,
                category: 'Prenumeratos',
                description: 'Muzika',
                frequency: 'monthly',
                startDate: '2026-10-31',
            })
            .expect(201)

        const ruleId = createResponse.body.recurringRule.id

        await request(app)
            .post('/api/recurring-rules/generate')
            .set('authorization', clientAAdminAuthorization)
            .send({ throughDate: '2026-11-30' })
            .expect(200)

        const deleteResponse = await request(app)
            .delete('/api/recurring-rules/' + ruleId + '/transactions')
            .set('authorization', clientAAdminAuthorization)
            .expect(200)

        expect(deleteResponse.body.deletedCount).toBe(2)

        const transactionsResponse = await request(app)
            .get('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .expect(200)

        const ruleTransactions =
            transactionsResponse.body.transactions.filter(
                function findRuleTransaction(transaction) {
                    return transaction.recurringRuleId === ruleId
                },
            )

        expect(ruleTransactions.length).toBe(0)

        const regenerateResponse = await request(app)
            .post('/api/recurring-rules/generate')
            .set('authorization', clientAAdminAuthorization)
            .send({ throughDate: '2026-11-30' })
            .expect(200)

        expect(regenerateResponse.body.generatedTransactions.length).toBe(2)
    })

    test('leidžia ištrinti tik savo periodinę taisyklę', async function () {
        const clientARuleResponse = await request(app)
            .post('/api/recurring-rules')
            .set('authorization', clientAAdminAuthorization)
            .send({
                type: 'expense',
                amountCents: 1999,
                category: 'Prenumeratos',
                frequency: 'monthly',
                startDate: '2026-11-01',
            })
            .expect(201)

        const clientBRuleResponse = await request(app)
            .post('/api/recurring-rules')
            .set('authorization', clientBAdminAuthorization)
            .send({
                type: 'income',
                amountCents: 5000,
                category: 'Papildomos pajamos',
                frequency: 'monthly',
                startDate: '2026-11-01',
            })
            .expect(201)

        const clientARuleId =
            clientARuleResponse.body.recurringRule.id
        const clientBRuleId =
            clientBRuleResponse.body.recurringRule.id

        await request(app)
            .delete('/api/recurring-rules/' + clientBRuleId)
            .set('authorization', clientAAdminAuthorization)
            .expect(404)

        await request(app)
            .delete('/api/recurring-rules/' + clientARuleId)
            .set('authorization', clientAAdminAuthorization)
            .expect(204)

        const clientARulesResponse = await request(app)
            .get('/api/recurring-rules')
            .set('authorization', clientAAdminAuthorization)
            .expect(200)

        const clientBRulesResponse = await request(app)
            .get('/api/recurring-rules')
            .set('authorization', clientBAdminAuthorization)
            .expect(200)

        expect(clientARulesResponse.body.recurringRules.length).toBe(0)
        expect(clientBRulesResponse.body.recurringRules.length).toBe(1)
    })

    test('viewer gali peržiūrėti kliento nustatymus', async function () {
        const response = await request(app)
            .get('/api/client/settings')
            .set('authorization', clientAViewerAuthorization)
            .expect(200)

        expect(
            response.body.settings.allowedRecurringFrequencies,
        ).toEqual(['weekly', 'monthly', 'yearly'])
    })

    test('viewer negali pakeisti kliento nustatymų', async function () {
        await request(app)
            .patch('/api/client/settings')
            .set('authorization', clientAViewerAuthorization)
            .send({
                allowedRecurringFrequencies: ['monthly'],
            })
            .expect(403)
    })

    test('kliento nustatymas keičia tik jo taisyklių kūrimą', async function () {
        await request(app)
            .patch('/api/client/settings')
            .set('authorization', clientAAdminAuthorization)
            .send({
                allowedRecurringFrequencies: ['monthly'],
            })
            .expect(200)

        const weeklyRule = {
            type: 'expense',
            amountCents: 1000,
            category: 'Testas',
            frequency: 'weekly',
            startDate: '2026-11-01',
        }

        await request(app)
            .post('/api/recurring-rules')
            .set('authorization', clientAAdminAuthorization)
            .send(weeklyRule)
            .expect(400)

        await request(app)
            .post('/api/recurring-rules')
            .set('authorization', clientBAdminAuthorization)
            .send(weeklyRule)
            .expect(201)
    })

    test('neleidžia išjungti visų pasikartojimo dažnių', async function () {
        const response = await request(app)
            .patch('/api/client/settings')
            .set('authorization', clientAAdminAuthorization)
            .send({
                allowedRecurringFrequencies: [],
            })
            .expect(400)

        expect(response.body.error).toBe(
            'Pasirinkite bent vieną leidžiamą dažnį',
        )
    })
})
