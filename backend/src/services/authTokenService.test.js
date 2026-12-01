import {
    afterEach,
    beforeEach,
    describe,
    expect,
    test,
} from 'vitest'
import {
    createAccessToken,
    verifyAccessToken,
} from './authTokenService.js'

describe('authTokenService', function () {
    beforeEach(function () {
        process.env.JWT_SECRET =
            'test-only-secret-with-more-than-32-characters'
    })

    afterEach(function () {
        delete process.env.JWT_SECRET
    })

    test('sukuria ir patikrina prisijungimo tokeną', function () {
        const token = createAccessToken({
            id: '000000000000000000000010',
            clientId: '000000000000000000000001',
            role: 'admin',
        })

        const payload = verifyAccessToken(token)

        expect(payload.sub).toBe(
            '000000000000000000000010',
        )
        expect(payload.clientId).toBe(
            '000000000000000000000001',
        )
        expect(payload.role).toBe('admin')
    })

    test('atmeta pakeistą tokeną', function () {
        const token = createAccessToken({
            id: '000000000000000000000010',
            clientId: '000000000000000000000001',
            role: 'admin',
        })

        const changedToken = token.slice(0, -1) + 'x'

        expect(function verifyChangedToken() {
            verifyAccessToken(changedToken)
        }).toThrow()
    })
})