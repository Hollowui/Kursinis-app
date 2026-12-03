import bcrypt from 'bcryptjs'
import {
    afterEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest'
import { User } from '../models/User.js'
import {
    createClientUser,
    updateClientUser,
    UserValidationError,
} from './userService.js'

const CLIENT_ID = '000000000000000000000001'
const USER_ID = '000000000000000000000020'

describe('Vienetiniai su imituota DB: vartotojų valdymas', function () {
    afterEach(function () {
        vi.restoreAllMocks()
    })

    test('pagal nutylėjimą sukuria member vartotoją', async function () {
        vi.spyOn(User, 'exists').mockResolvedValue(null)
        vi.spyOn(User, 'create').mockImplementation(
            async function (userData) {
                const passwordMatches = await bcrypt.compare(
                    'slaptazodis123',
                    userData.passwordHash,
                )

                expect(passwordMatches).toBe(true)
                expect(userData.clientId).toBe(CLIENT_ID)
                expect(userData.role).toBe('member')

                return {
                    _id: USER_ID,
                    email: userData.email,
                    role: userData.role,
                    active: userData.active,
                }
            },
        )

        const user = await createClientUser(CLIENT_ID, {
            email: 'NARYS@IMONE.LT',
            password: 'slaptazodis123',
        })

        expect(user.email).toBe('narys@imone.lt')
        expect(user.role).toBe('member')
        expect(user.active).toBe(true)
    })

    test('atmeta nežinomą rolę', async function () {
        await expect(createClientUser(CLIENT_ID, {
            email: 'narys@imone.lt',
            password: 'slaptazodis123',
            role: 'owner',
        })).rejects.toBeInstanceOf(UserValidationError)
    })

    test('neleidžia išjungti paskutinio administratoriaus', async function () {
        vi.spyOn(User, 'findOne').mockReturnValue({
            lean: vi.fn().mockResolvedValue({
                _id: USER_ID,
                clientId: CLIENT_ID,
                email: 'admin@imone.lt',
                role: 'admin',
                active: true,
            }),
        })
        vi.spyOn(User, 'countDocuments').mockResolvedValue(0)

        await expect(updateClientUser(
            CLIENT_ID,
            USER_ID,
            { active: false },
        )).rejects.toThrow(
            'Organizacijoje turi likti bent vienas aktyvus administratorius',
        )
    })
})
