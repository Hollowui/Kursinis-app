import cors from 'cors'
import express from 'express'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { clientRouter } from './routes/clientRoutes.js'
import { recurringRuleRouter } from './routes/recurringRuleRoutes.js'
import { transactionRouter } from './routes/transactionRoutes.js'
import { authRouter } from './routes/authRoutes.js'
import { userRouter } from './routes/userRoutes.js'
import { budgetRouter } from './routes/budgetRoutes.js'
import { reportRouter } from './routes/reportRoutes.js'

export const app = express()
const frontendDirectory = resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../../frontend/dist',
)

const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000'

function checkCorsOrigin(origin, callback) {
    if (!origin || origin === allowedOrigin) {
        return callback(null, true)
    }

    callback(null, false)
}

app.disable('x-powered-by')

app.use(cors({ origin: checkCorsOrigin }))
app.use(express.json({ limit: '100kb' }))
app.use(function addSecurityHeaders(request, response, next) {
    response.set({
        'Content-Security-Policy': [
            "default-src 'self'",
            "base-uri 'self'",
            "connect-src 'self'",
            "font-src 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
            "img-src 'self' data:",
            "object-src 'none'",
            "script-src 'self'",
            "style-src 'self' 'unsafe-inline'",
        ].join('; '),
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
    })

    next()
})

app.get('/api/health', (request, response) => {
    response.json({
        status: 'ok',
        message: 'Budget Tracker API veikia',
    })
})

app.use('/api/auth', authRouter)
app.use('/api/client', clientRouter)
app.use('/api/users', userRouter)
app.use('/api/budgets', budgetRouter)
app.use('/api/reports', reportRouter)
app.use('/api/transactions', transactionRouter)
app.use('/api/recurring-rules', recurringRuleRouter)

app.use(express.static(frontendDirectory))

app.use((request, response, next) => {
    if (
        request.method !== 'GET' ||
        request.path.startsWith('/api/')
    ) {
        return next()
    }

    response.sendFile(
        resolve(frontendDirectory, 'index.html'),
        (error) => {
            if (error) next(error)
        },
    )
})

app.use((error, request, response, next) => {
    if (error && error.type === 'entity.too.large') {
        return response.status(413).json({
            error: 'Užklausos duomenys yra per dideli',
        })
    }

    console.error(error)

    response.status(500).json({
        error: 'Vidinė serverio klaida',
    })
})
