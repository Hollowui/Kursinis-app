import jwt from 'jsonwebtoken'
import request from 'supertest'
import { beforeEach, describe, expect, test } from 'vitest'
import { app } from './app.js'
import {
    CLIENT_A_ID,
    CLIENT_B_ID,
    resetStore,
} from './data/store.js'
import { createAccessToken } from './services/authTokenService.js'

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

describe('API integraciniai: SaaS saugumas', function () {
    let clientAAdminAuthorization
    let clientAMemberAuthorization
    let clientAViewerAuthorization
    let clientBAdminAuthorization

    beforeEach(function () {
        process.env.JWT_SECRET = TEST_JWT_SECRET
        resetStore()

        clientAAdminAuthorization = createAuthorization(
            ADMIN_USER_ID,
            CLIENT_A_ID,
            'admin',
        )
        clientAMemberAuthorization = createAuthorization(
            MEMBER_USER_ID,
            CLIENT_A_ID,
            'member',
        )
        clientAViewerAuthorization = createAuthorization(
            VIEWER_USER_ID,
            CLIENT_A_ID,
            'viewer',
        )
        clientBAdminAuthorization = createAuthorization(
            ADMIN_USER_ID,
            CLIENT_B_ID,
            'admin',
        )
    })

    test('atmeta pasibaigusį JWT', async function () {
        const expiredToken = jwt.sign(
            {
                clientId: CLIENT_A_ID,
                role: 'admin',
            },
            TEST_JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: -1,
                issuer: 'budget-tracker',
                subject: ADMIN_USER_ID,
            },
        )

        await request(app)
            .get('/api/transactions')
            .set('authorization', 'Bearer ' + expiredToken)
            .expect(401)
    })

    test('atmeta pasirašytą JWT su nežinoma role', async function () {
        const authorization = createAuthorization(
            ADMIN_USER_ID,
            CLIENT_A_ID,
            'owner',
        )

        await request(app)
            .get('/api/transactions')
            .set('authorization', authorization)
            .expect(401)
    })

    test('viewer negali suklastoti admin rolės per body', async function () {
        await request(app)
            .post('/api/transactions')
            .set('authorization', clientAViewerAuthorization)
            .send({
                role: 'admin',
                clientId: CLIENT_A_ID,
                type: 'expense',
                amountCents: 1000,
                category: 'Testas',
                date: '2026-11-10',
            })
            .expect(403)
    })

    test('member negali valdyti organizacijos vartotojų', async function () {
        await request(app)
            .get('/api/users')
            .set('authorization', clientAMemberAuthorization)
            .expect(403)
    })

    test('neleidžia pakeisti kito kliento operacijos', async function () {
        await request(app)
            .patch('/api/transactions/transaction-b-1')
            .set('authorization', clientAAdminAuthorization)
            .send({ amountCents: 999999 })
            .expect(404)

        const response = await request(app)
            .get('/api/transactions')
            .set('authorization', clientBAdminAuthorization)
            .expect(200)

        expect(response.body.transactions[0].amountCents).toBe(2500)
    })

    test('neleidžia body pasirinkti kito kliento', async function () {
        const response = await request(app)
            .post('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .send({
                clientId: CLIENT_B_ID,
                type: 'income',
                amountCents: 10000,
                category: 'Testas',
                date: '2026-11-10',
            })
            .expect(201)

        expect(response.body.transaction.clientId).toBe(CLIENT_A_ID)
    })

    test('grąžina pagrindines HTTP saugumo antraštes', async function () {
        const response = await request(app)
            .get('/api/health')
            .expect(200)

        expect(response.headers['x-powered-by']).toBeUndefined()
        expect(response.headers['x-content-type-options']).toBe('nosniff')
        expect(response.headers['x-frame-options']).toBe('DENY')
        expect(response.headers['referrer-policy']).toBe('no-referrer')
        expect(response.headers['content-security-policy']).toContain(
            "default-src 'self'",
        )
    })

    test('CORS neleidžia nepatikimos svetainės', async function () {
        const response = await request(app)
            .get('/api/health')
            .set('origin', 'https://evil.example')
            .expect(200)

        expect(response.headers['access-control-allow-origin'])
            .toBeUndefined()
    })

    test('atmeta per didelę JSON užklausą', async function () {
        const response = await request(app)
            .post('/api/transactions')
            .set('authorization', clientAAdminAuthorization)
            .send({ value: 'x'.repeat(110000) })
            .expect(413)

        expect(response.body.error).toBe(
            'Užklausos duomenys yra per dideli',
        )
    })
})
