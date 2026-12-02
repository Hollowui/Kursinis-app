export const CLIENT_A_ID = '000000000000000000000001'
export const CLIENT_B_ID = '000000000000000000000002'

function createInitialTransactions() {
    return [
        {
            id: 'transaction-a-1',
            clientId: CLIENT_A_ID,
            type: 'expense',
            amountCents: 4500,
            category: 'Maistas',
            description: 'Parduotuvė',
            date: '2026-11-01T00:00:00.000Z',
        },
        {
            id: 'transaction-b-1',
            clientId: CLIENT_B_ID,
            type: 'expense',
            amountCents: 2500,
            category: 'Transportas',
            description: 'Kuras',
            date: '2026-11-02T00:00:00.000Z',
        },
    ]
}

function createInitialClients() {
    return [
        {
            id: CLIENT_A_ID,
            name: 'Klientas A',
            code: 'client-a',
            settings: {
                allowedRecurringFrequencies: [
                    'weekly',
                    'monthly',
                    'yearly',
                ],
            },
        },
        {
            id: CLIENT_B_ID,
            name: 'Klientas B',
            code: 'client-b',
            settings: {
                allowedRecurringFrequencies: [
                    'weekly',
                    'monthly',
                    'yearly',
                ],
            },
        },
    ]
}

export const store = {
    clients: createInitialClients(),
    budgets: [],
    transactions: createInitialTransactions(),
    recurringRules: [],
}

export function resetStore() {
    store.clients = createInitialClients()
    store.budgets = []
    store.transactions = createInitialTransactions()
    store.recurringRules = []
}
