export const TRANSACTIONS_PER_PAGE = 10

export function filterTransactions(transactions, filters) {
  return transactions.filter(function matchesFilters(transaction) {
    const date = transaction.date.slice(0, 10)
    const category = transaction.category.toLowerCase()

    if (filters.type !== 'all' && transaction.type !== filters.type) {
      return false
    }
    if (!category.includes(filters.category.trim().toLowerCase())) {
      return false
    }
    if (filters.fromDate && date < filters.fromDate) {
      return false
    }
    if (filters.toDate && date > filters.toDate) {
      return false
    }

    return true
  })
}

export function getTransactionPage(transactions, selectedPage) {
  const pageCount = Math.max(1, Math.ceil(transactions.length / TRANSACTIONS_PER_PAGE))
  const page = Math.max(1, Math.min(selectedPage, pageCount))
  const start = (page - 1) * TRANSACTIONS_PER_PAGE

  return {
    page: page,
    pageCount: pageCount,
    start: start,
    transactions: transactions.slice(start, start + TRANSACTIONS_PER_PAGE),
  }
}

export function getCategorySuggestions(transactions, rules, budgets) {
  const categories = []
  const categoryKeys = new Set()

  transactions.concat(rules, budgets).forEach(function addCategory(item) {
    const category = item.category.trim()
    const key = category.toLowerCase()

    if (category && !categoryKeys.has(key)) {
      categoryKeys.add(key)
      categories.push(category)
    }
  })

  return categories.sort(function sortCategories(first, second) {
    return first.localeCompare(second, 'lt')
  })
}
