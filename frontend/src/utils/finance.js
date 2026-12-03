export function formatMoney(amountCents) {
  const formatter = new Intl.NumberFormat('lt-LT', {
    style: 'currency',
    currency: 'EUR',
  })

  return formatter.format(amountCents / 100)
}

export function calculateSummary(transactions) {
  let income = 0
  let expense = 0

  transactions.forEach(function addTransaction(transaction) {
    if (transaction.type === 'income') {
      income += transaction.amountCents
    } else {
      expense += transaction.amountCents
    }
  })

  return {
    income: income,
    expense: expense,
    balance: income - expense,
  }
}

export function getToday() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Vilnius',
  }).format(new Date())
}

export function getRoleName(role) {
  if (role === 'admin') {
    return 'administratorius'
  }

  if (role === 'member') {
    return 'narys'
  }

  return 'peržiūra'
}
