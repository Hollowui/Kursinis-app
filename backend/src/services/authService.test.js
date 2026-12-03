import bcrypt from 'bcryptjs'
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest'
import { Client } from '../models/Client.js'
import { User } from '../models/User.js'
import {
    EmailAlreadyRegisteredError,
    RegistrationValidationError,
    registerUser,
} from './authService.js'

const TEST_JWT_SECRET =
    'test-only-secret-with-more-than-32-characters'
const CLIENT_ID = '000000000000000000000100'
const USER_ID = '000000000000000000000101'

describe('Vienetiniai su imituota DB: registracija', function () {
    beforeEach(function () {
        process.env.JWT_SECRET = TEST_JWT_SECRET
    })

    afterEach(function () {
        vi.restoreAllMocks()
        delete process.env.JWT_SECRET
    })

    test('sukuria organizaciją ir pirmą administratorių', async function () {
        vi.spyOn(User, 'exists').mockResolvedValue(null)
        vi.spyOn(Client, 'create').mockResolvedValue({
            _id: CLIENT_ID,
            name: 'Mano įmonė',
            code: 'mano-imone-test1234',
        })
        const createUser = vi.spyOn(User, 'create')
            .mockImplementation(async function (userData) {
                const passwordMatches = await bcrypt.compare(
                    'slaptazodis123',
                    userData.passwordHash,
                )

                expect(passwordMatches).toBe(true)
                expect(userData.clientId).toBe(CLIENT_ID)
                expect(userData.role).toBe('admin')

                return {
                    _id: USER_ID,
                    email: userData.email,
                    role: userData.role,
                }
            })

        const result = await registerUser({
            organizationName: 'Mano įmonė',
            email: 'ADMIN@IMONE.LT',
            password: 'slaptazodis123',
            role: 'viewer',
            clientId: '000000000000000000000999',
        })

        expect(createUser).toHaveBeenCalledOnce()
        expect(result.user.email).toBe('admin@imone.lt')
        expect(result.user.role).toBe('admin')
        expect(result.user.client.id).toBe(CLIENT_ID)
        expect(result.accessToken).toBeTruthy()
    })

    test('atmeta per trumpą slaptažodį', async function () {
        await expect(registerUser({
            organizationName: 'Mano įmonė',
            email: 'admin@imone.lt',
            password: 'trumpas',
        })).rejects.toBeInstanceOf(RegistrationValidationError)
    })

    test('neleidžia registruoti naudojamo el. pašto', async function () {
        vi.spyOn(User, 'exists').mockResolvedValue({
            _id: USER_ID,
        })

        await expect(registerUser({
            organizationName: 'Mano įmonė',
            email: 'admin@imone.lt',
            password: 'slaptazodis123',
        })).rejects.toBeInstanceOf(EmailAlreadyRegisteredError)
    })
})
