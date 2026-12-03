import mongoose from 'mongoose'
import { Budget } from '../models/Budget.js'
import { isDatabaseConnected } from './database.js'
import { store } from './store.js'

function serializeBudget(budget) {
    if (!budget._id) {
        return budget
    }

    return {
        id: budget._id.toString(),
        clientId: budget.clientId.toString(),
        month: budget.month,
        category: budget.category,
        categoryKey: budget.categoryKey,
        limitCents: budget.limitCents,
    }
}

export async function findBudgets(clientId, month) {
    if (!isDatabaseConnected()) {
        return store.budgets
            .filter(function findBudget(budget) {
                return budget.clientId === clientId &&
                    budget.month === month
            })
            .sort(function sortByCategory(first, second) {
                return first.category.localeCompare(second.category)
            })
    }

    const budgets = await Budget.find({
        clientId: clientId,
        month: month,
    })
        .sort({ category: 1 })
        .lean()

    return budgets.map(serializeBudget)
}

export async function upsertBudgetRecord(budgetData) {
    if (!isDatabaseConnected()) {
        const existingBudget = store.budgets.find(
            function findBudget(budget) {
                return budget.clientId === budgetData.clientId &&
                    budget.month === budgetData.month &&
                    budget.categoryKey === budgetData.categoryKey
            },
        )

        if (existingBudget) {
            existingBudget.category = budgetData.category
            existingBudget.limitCents = budgetData.limitCents
            return existingBudget
        }

        store.budgets.push(budgetData)
        return budgetData
    }

    const budget = await Budget.findOneAndUpdate(
        {
            clientId: budgetData.clientId,
            month: budgetData.month,
            categoryKey: budgetData.categoryKey,
        },
        budgetData,
        {
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true,
            upsert: true,
        },
    ).lean()

    return serializeBudget(budget)
}

export async function deleteBudgetRecord(clientId, budgetId) {
    if (!isDatabaseConnected()) {
        const budgetIndex = store.budgets.findIndex(
            function findBudget(budget) {
                return budget.id === budgetId &&
                    budget.clientId === clientId
            },
        )

        if (budgetIndex === -1) {
            return false
        }

        store.budgets.splice(budgetIndex, 1)
        return true
    }

    if (!mongoose.isValidObjectId(budgetId)) {
        return false
    }

    const result = await Budget.deleteOne({
        _id: budgetId,
        clientId: clientId,
    })

    return result.deletedCount === 1
}
