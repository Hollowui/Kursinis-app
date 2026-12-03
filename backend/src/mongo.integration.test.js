import mongoose from 'mongoose'
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    test,
} from 'vitest'
import { CLIENT_A_ID, CLIENT_B_ID } from './data/store.js'
import { Client } from './models/Client.js'
import { RecurringRule } from './models/RecurringRule.js'
import { Transaction } from './models/Transaction.js'
import {
    createRecurringRule,
    generateDueTransactions,
} from './services/recurringRuleService.js'
import { listTransactions } from './services/transactionService.js'

const TEST_DATABASE_NAME = 'budget_tracker_test'
const testDatabaseUri = process.env.TEST_MONGODB_URI

let describeMongoTest = describe.skip

if (testDatabaseUri) {
    describeMongoTest = describe
}

function ensureTestDatabaseIsSelected() {
    if (mongoose.connection.name !== TEST_DATABASE_NAME) {
        throw new Error(
            'MongoDB integracinis testas gali naudoti tik ' +
                TEST_DATABASE_NAME +
                ' bazę',
        )
    }
}

async function clearTestCollections() {
    ensureTestDatabaseIsSelected()

    await Transaction.deleteMany({})
    await RecurringRule.deleteMany({})
    await Client.deleteMany({})
}

async function createTestClients() {
    await Client.create([
        {
            _id: CLIENT_A_ID,
            name: 'Testo klientas A',
            code: 'test-client-a',
        },
        {
            _id: CLIENT_B_ID,
            name: 'Testo klientas B',
            code: 'test-client-b',
        },
    ])
}

describeMongoTest('MongoDB integraciniai: periodinių operacijų scenarijus', function () {
    beforeAll(async function () {
        await mongoose.connect(testDatabaseUri)
        ensureTestDatabaseIsSelected()
        await Transaction.syncIndexes()
    })

    beforeEach(async function () {
        await clearTestCollections()
        await createTestClients()
    })

    afterAll(async function () {
        if (mongoose.connection.readyState === 1) {
            ensureTestDatabaseIsSelected()
            await mongoose.connection.dropDatabase()
            await mongoose.disconnect()
        }
    })

    test(
        'generuoja be dublikatų ir izoliuoja dviejų klientų duomenis',
        async function () {
            const clientARule = await createRecurringRule(
                CLIENT_A_ID,
                {
                    type: 'expense',
                    amountCents: 65000,
                    category: 'Būstas',
                    description: 'Kliento A nuoma',
                    frequency: 'monthly',
                    startDate: '2027-01-31',
                },
            )

            await createRecurringRule(CLIENT_B_ID, {
                type: 'income',
                amountCents: 120000,
                category: 'Atlyginimas',
                description: 'Kliento B atlyginimas',
                frequency: 'monthly',
                startDate: '2027-01-15',
            })

            const clientAResult = await generateDueTransactions(
                CLIENT_A_ID,
                '2027-03-31',
            )
            const clientBResult = await generateDueTransactions(
                CLIENT_B_ID,
                '2027-03-31',
            )

            expect(clientAResult.generatedTransactions).toHaveLength(3)
            expect(clientBResult.generatedTransactions).toHaveLength(3)

            await RecurringRule.updateOne(
                { _id: clientARule.id },
                { nextOccurrenceDate: '2027-01-31' },
            )

            const repeatedResult = await generateDueTransactions(
                CLIENT_A_ID,
                '2027-03-31',
            )

            expect(repeatedResult.generatedTransactions).toHaveLength(0)
            expect(repeatedResult.skippedDuplicates).toBe(3)

            const clientATransactions = await listTransactions(CLIENT_A_ID)
            const clientBTransactions = await listTransactions(CLIENT_B_ID)

            expect(clientATransactions).toHaveLength(3)
            expect(clientBTransactions).toHaveLength(3)

            expect(
                clientATransactions.every(function belongsToClientA(
                    transaction,
                ) {
                    return transaction.clientId === CLIENT_A_ID
                }),
            ).toBe(true)

            expect(
                clientBTransactions.every(function belongsToClientB(
                    transaction,
                ) {
                    return transaction.clientId === CLIENT_B_ID
                }),
            ).toBe(true)

            expect(
                clientATransactions.some(function containsClientBData(
                    transaction,
                ) {
                    return transaction.category === 'Atlyginimas'
                }),
            ).toBe(false)
        },
    )
})
