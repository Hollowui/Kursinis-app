import { randomUUID } from 'node:crypto'
import { calculateNextOccurrence } from '../domain/calculateNextOccurrence.js'
import {
    deleteRecurringRuleRecord,
    findClientById,
    findRecurringRules,
    deleteTransactionsByRule,
    insertRecurringRule,
    insertTransaction,
    occurrenceExists,
    updateRuleNextDate,
} from '../data/repository.js'
import { ValidationError } from './transactionService.js'

const SUPPORTED_FREQUENCIES = ['weekly', 'monthly', 'yearly']
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function normalizeClientId(clientId) {
    return clientId.toString()
}

function parseDateOnly(value, fieldName) {
    if (typeof value !== 'string') {
        throw new ValidationError(`${fieldName} yra netinkama`)
    }

    const match = DATE_ONLY_PATTERN.exec(value)

    if (!match) {
        throw new ValidationError(
            `${fieldName} turi būti YYYY-MM-DD formato`,
        )
    }

    const [, yearText, monthText, dayText] = match
    const year = Number(yearText)
    const month = Number(monthText)
    const day = Number(dayText)
    const date = new Date(year, month - 1, day)

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        throw new ValidationError(`${fieldName} yra netinkama`)
    }

    return date
}

function formatDateOnly(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}

function validateRule(input) {
    if (!['income', 'expense'].includes(input.type)) {
        throw new ValidationError(
            'Operacijos tipas turi būti income arba expense',
        )
    }

    if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) {
        throw new ValidationError(
            'Suma turi būti teigiamas sveikas centų skaičius',
        )
    }

    if (typeof input.category !== 'string' || input.category.trim() === '') {
        throw new ValidationError('Kategorija yra privaloma')
    }

    if (!SUPPORTED_FREQUENCIES.includes(input.frequency)) {
        throw new ValidationError(
            'Dažnis turi būti weekly, monthly arba yearly',
        )
    }

    const startDate = parseDateOnly(input.startDate, 'Pradžios data')
    let endDate = null

    if (input.endDate) {
        endDate = parseDateOnly(input.endDate, 'Pabaigos data')

        if (endDate < startDate) {
            throw new ValidationError(
                'Pabaigos data negali būti ankstesnė už pradžios datą',
            )
        }
    }

    let description = ''

    if (typeof input.description === 'string') {
        description = input.description.trim()
    }

    let formattedEndDate = null

    if (endDate) {
        formattedEndDate = formatDateOnly(endDate)
    }

    return {
        type: input.type,
        amountCents: input.amountCents,
        category: input.category.trim(),
        description: description,
        frequency: input.frequency,
        startDate: formatDateOnly(startDate),
        endDate: formattedEndDate,
        active: input.active !== false,
    }
}

export async function listRecurringRules(clientId) {
    const normalizedClientId = normalizeClientId(clientId)
    return findRecurringRules(normalizedClientId)
}

export async function deleteRecurringRuleTransactions(clientId, ruleId) {
    const normalizedClientId = normalizeClientId(clientId)
    const rules = await findRecurringRules(normalizedClientId)
    const rule = rules.find(function findRule(rule) {
        return rule.id === ruleId
    })

    if (!rule) {
        return null
    }

    const deletedCount = await deleteTransactionsByRule(
        normalizedClientId,
        ruleId,
    )

    await updateRuleNextDate(rule.id, rule.startDate)

    return deletedCount
}

export async function deleteRecurringRule(clientId, ruleId) {
    const normalizedClientId = normalizeClientId(clientId)

    return deleteRecurringRuleRecord(
        normalizedClientId,
        ruleId,
    )
}

export async function createRecurringRule(clientId, input) {
    const ruleData = validateRule(input)
    const normalizedClientId = normalizeClientId(clientId)
    const client = await findClientById(normalizedClientId)

    if (!client) {
        return null
    }

    const allowedFrequencies =
        client.settings.allowedRecurringFrequencies

    if (!allowedFrequencies.includes(ruleData.frequency)) {
        throw new ValidationError(
            'Šio kliento nustatymai neleidžia pasirinkto dažnio',
        )
    }

    const rule = {
        id: randomUUID(),
        clientId: normalizedClientId,
        ...ruleData,
        nextOccurrenceDate: ruleData.startDate,
    }

    return insertRecurringRule(rule)
}

async function hasGeneratedOccurrence(rule, occurrenceDate) {
    return occurrenceExists(
        rule.clientId,
        rule.id,
        occurrenceDate,
    )
}

function buildTransaction(rule, occurrenceDate) {
    return {
        id: randomUUID(),
        clientId: rule.clientId,
        type: rule.type,
        amountCents: rule.amountCents,
        category: rule.category,
        description: rule.description,
        date: `${occurrenceDate}T00:00:00.000Z`,
        recurringRuleId: rule.id,
        occurrenceDate,
    }
}

export async function generateDueTransactions(clientId, throughDateValue) {
    const normalizedClientId = normalizeClientId(clientId)
    const throughDate = parseDateOnly(
        throughDateValue,
        'Generavimo data',
    )
    const generatedTransactions = []
    let skippedDuplicates = 0

    const rules = await findRecurringRules(normalizedClientId)

    for (const rule of rules) {
        if (!rule.active) {
            continue
        }

        const startDate = parseDateOnly(rule.startDate, 'Pradžios data')
        let endDate = null

        if (rule.endDate) {
            endDate = parseDateOnly(rule.endDate, 'Pabaigos data')
        }
        let occurrenceDate = parseDateOnly(
            rule.nextOccurrenceDate,
            'Kita vykdymo data',
        )

        while (
            occurrenceDate <= throughDate &&
            (!endDate || occurrenceDate <= endDate)
        ) {
            const occurrenceDateValue = formatDateOnly(occurrenceDate)

            const duplicate = await hasGeneratedOccurrence(
                rule,
                occurrenceDateValue,
            )

            if (duplicate) {
                skippedDuplicates += 1
            } else {
                const transaction = buildTransaction(
                    rule,
                    occurrenceDateValue,
                )

                const savedTransaction = await insertTransaction(
                    transaction,
                )
                generatedTransactions.push(savedTransaction)
            }

            occurrenceDate = calculateNextOccurrence(
                occurrenceDate,
                rule.frequency,
                startDate,
            )
        }

        rule.nextOccurrenceDate = formatDateOnly(occurrenceDate)
        await updateRuleNextDate(
            rule.id,
            rule.nextOccurrenceDate,
        )
    }

    return {
        generatedTransactions,
        skippedDuplicates,
    }
}
