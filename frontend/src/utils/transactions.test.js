import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  filterTransactions,
  getCategorySuggestions,
  getTransactionPage,
} from './transactions.js'

const transactions = [
  { id: '1', type: 'expense', category: 'Maistas', date: '2026-12-01T00:00:00Z' },
  { id: '2', type: 'expense', category: 'Maistas', date: '2026-12-03T00:00:00Z' },
  { id: '3', type: 'income', category: 'Atlyginimas', date: '2026-12-03T00:00:00Z' },
  { id: '4', type: 'expense', category: 'Kuras', date: '2026-12-04T00:00:00Z' },
]

test('datos intervalas įtraukia abi ribas ir derinamas su kitais filtrais', function () {
  const result = filterTransactions(transactions, {
    type: 'expense', category: ' MAISTAS ',
    fromDate: '2026-12-01', toDate: '2026-12-03',
  })

  assert.deepEqual(result.map(function getId(transaction) {
    return transaction.id
  }), ['1', '2'])
})

test('tušti filtrai palieka visas operacijas, apverstas intervalas neranda įrašų', function () {
  assert.equal(filterTransactions(transactions, {
    type: 'all', category: '', fromDate: '', toDate: '',
  }).length, 4)
  assert.equal(filterTransactions(transactions, {
    type: 'all', category: '', fromDate: '2026-12-04', toDate: '2026-12-01',
  }).length, 0)
})

test('vienpusis datos filtras leidžia apriboti tik pradžią arba pabaigą', function () {
  assert.equal(filterTransactions(transactions, {
    type: 'all', category: '', fromDate: '2026-12-03', toDate: '',
  }).length, 3)
  assert.equal(filterTransactions(transactions, {
    type: 'all', category: '', fromDate: '', toDate: '2026-12-01',
  }).length, 1)
})

test('puslapiavimas rodo po 10 ir sutrumpėjus sąrašui apriboja puslapį', function () {
  const items = []
  for (let index = 1; index <= 23; index += 1) {
    items.push({ id: String(index) })
  }

  const secondPage = getTransactionPage(items, 2)
  assert.equal(secondPage.transactions.length, 10)
  assert.equal(secondPage.transactions[0].id, '11')
  assert.equal(secondPage.pageCount, 3)
  const lastPage = getTransactionPage(items, 9)
  assert.equal(lastPage.page, 3)
  assert.equal(lastPage.transactions.length, 3)
  assert.equal(getTransactionPage(items.slice(0, 4), 3).page, 1)
  assert.equal(items.length, 23)
})

test('tuščias sąrašas turi vieną tuščią puslapį', function () {
  assert.deepEqual(getTransactionPage([], 4), {
    page: 1, pageCount: 1, start: 0, transactions: [],
  })
})

test('kategorijų pasiūlymai nesidubliuoja ir neapjungia skirtingų pavadinimų', function () {
  const result = getCategorySuggestions(
    [{ category: ' Maistas ' }],
    [{ category: 'maistas' }],
    [{ category: 'Maisto prekės' }, { category: '' }],
  )

  assert.equal(result.length, 2)
  assert.ok(result.includes('Maistas'))
  assert.ok(result.includes('Maisto prekės'))
})
