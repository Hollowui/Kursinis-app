import {
    afterEach,
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest'
import { isDatabaseConnected } from '../data/database.js'
import { User } from '../models/User.js'
import { createAccessToken } from '../services/authTokenService.js'
import { authenticateUser } from './authentication.js'

vi.mock('../data/database.js', function mockDatabase() {
    return {
        isDatabaseConnected: vi.fn(),
    }
})

vi.mock('../models/User.js', function mockUserModel() {
    return {
        User: {
            exists: vi.fn(),
        },
    }
})

const TEST_JWT_SECRET =
    'test-only-secret-with-more-than-32-characters'
const USER_ID = '000000000000000000000010'
const CLIENT_ID = '000000000000000000000001'

function createRequest(token) {
    return {
        header: vi.fn().mockReturnValue('Bearer ' + token),
    }
}

function createResponse() {
    const response = {
        status: vi.fn(),
        json: vi.fn(),
    }

    response.status.mockReturnValue(response)
    response.json.mockReturnValue(response)
    return response
}

describe('Vienetiniai su imituota DB: aktyvaus vartotojo patikra', function () {
    beforeEach(function () {
        process.env.JWT_SECRET = TEST_JWT_SECRET
        isDatabaseConnected.mockReturnValue(true)
    })

    afterEach(function () {
        vi.clearAllMocks()
        delete process.env.JWT_SECRET
    })

    test('atmeta išjungto arba pakeistos rolės vartotojo tokeną', async function () {
        User.exists.mockResolvedValue(null)
        const token = createAccessToken({
            id: USER_ID,
            clientId: CLIENT_ID,
            role: 'member',
        })
        const request = createRequest(token)
        const response = createResponse()
        const next = vi.fn()

        await authenticateUser(request, response, next)

        expect(User.exists).toHaveBeenCalledWith({
            _id: USER_ID,
            clientId: CLIENT_ID,
            role: 'member',
            active: true,
        })
        expect(response.status).toHaveBeenCalledWith(401)
        expect(next).not.toHaveBeenCalled()
    })

    test('praleidžia aktyvų vartotoją su nepakeista role', async function () {
        User.exists.mockResolvedValue({ _id: USER_ID })
        const token = createAccessToken({
            id: USER_ID,
            clientId: CLIENT_ID,
            role: 'admin',
        })
        const request = createRequest(token)
        const response = createResponse()
        const next = vi.fn()

        await authenticateUser(request, response, next)

        expect(request.clientId).toBe(CLIENT_ID)
        expect(request.user.role).toBe('admin')
        expect(next).toHaveBeenCalledOnce()
    })
})
