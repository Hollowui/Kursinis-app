import { isDatabaseConnected } from '../data/database.js'
import { User } from '../models/User.js'
import { verifyAccessToken } from '../services/authTokenService.js'

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i
const ALLOWED_ROLES = ['admin', 'member', 'viewer']

function readBearerToken(request) {
    const authorization = request.header('authorization')

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return null
    }

    const token = authorization.slice('Bearer '.length).trim()

    if (token === '') {
        return null
    }

    return token
}

export async function authenticateUser(request, response, next) {
    const token = readBearerToken(request)

    if (!token) {
        return response.status(401).json({
            error: 'Trūksta prisijungimo tokeno',
        })
    }

    try {
        const payload = verifyAccessToken(token)
        const validUserId = typeof payload.sub === 'string' &&
            OBJECT_ID_PATTERN.test(payload.sub)
        const validClientId = typeof payload.clientId === 'string' &&
            OBJECT_ID_PATTERN.test(payload.clientId)
        const validRole = ALLOWED_ROLES.includes(payload.role)

        if (!validUserId || !validClientId || !validRole) {
            return response.status(401).json({
                error: 'Prisijungimo tokenas yra netinkamas',
            })
        }

        if (isDatabaseConnected()) {
            const activeUser = await User.exists({
                _id: payload.sub,
                clientId: payload.clientId,
                role: payload.role,
                active: true,
            })

            if (!activeUser) {
                return response.status(401).json({
                    error: 'Vartotojas neaktyvus arba jo teisės pasikeitė',
                })
            }
        }

        request.user = {
            id: payload.sub,
            clientId: payload.clientId,
            role: payload.role,
        }
        request.clientId = payload.clientId

        next()
    } catch (error) {
        return response.status(401).json({
            error: 'Prisijungimo tokenas yra netinkamas arba nebegalioja',
        })
    }
}
