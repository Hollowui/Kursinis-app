import {
    findClientById,
    updateClientSettingsRecord,
} from '../data/repository.js'

const SUPPORTED_FREQUENCIES = ['weekly', 'monthly', 'yearly']

export class ClientSettingsValidationError extends Error {}

export async function getClientSettings(clientId) {
    const client = await findClientById(clientId.toString())

    if (!client) {
        return null
    }

    return client.settings
}

export async function updateClientSettings(clientId, input) {
    const frequencies = input.allowedRecurringFrequencies

    if (!Array.isArray(frequencies) || frequencies.length === 0) {
        throw new ClientSettingsValidationError(
            'Pasirinkite bent vieną leidžiamą dažnį',
        )
    }

    const uniqueFrequencies = Array.from(new Set(frequencies))
    const frequenciesValid = uniqueFrequencies.every(
        function checkFrequency(frequency) {
            return SUPPORTED_FREQUENCIES.includes(frequency)
        },
    )

    if (!frequenciesValid) {
        throw new ClientSettingsValidationError(
            'Pasirinktas nepalaikomas periodinės taisyklės dažnis',
        )
    }

    const client = await updateClientSettingsRecord(
        clientId.toString(),
        {
            allowedRecurringFrequencies: uniqueFrequencies,
        },
    )

    if (!client) {
        return null
    }

    return client.settings
}
