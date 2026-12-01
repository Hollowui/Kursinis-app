import jwt from 'jsonwebtoken'

const TOKEN_ISSUER = 'budget-tracker'
const TOKEN_EXPIRATION = '2h'

function getJwtSecret() {
    const jwtSecret = process.env.JWT_SECRET

    if (!jwtSecret || jwtSecret.length < 32) {
        throw new Error(
            'JWT_SECRET turi būti bent 32 simbolių ilgio',
        )
    }

    return jwtSecret
}

export function createAccessToken(user) {
    return jwt.sign(
        {
            clientId: user.clientId,
            role: user.role,
        },
        getJwtSecret(),
        {
            algorithm: 'HS256',
            expiresIn: TOKEN_EXPIRATION,
            issuer: TOKEN_ISSUER,
            subject: user.id,
        },
    )
}

export function verifyAccessToken(token) {
    return jwt.verify(
        token,
        getJwtSecret(),
        {
            algorithms: ['HS256'],
            issuer: TOKEN_ISSUER,
        },
    )
}