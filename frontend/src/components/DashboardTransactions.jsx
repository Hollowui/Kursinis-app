import { useState } from 'react'
import { formatMoney } from '../utils/finance.js'

const PAGE_SIZE = 5

export function DashboardTransactions(props) {
  const [selectedPage, setSelectedPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(props.transactions.length / PAGE_SIZE))
  const page = Math.min(selectedPage, pageCount)
  const start = (page - 1) * PAGE_SIZE
  const visibleTransactions = props.transactions.slice(start, start + PAGE_SIZE)

  function previousPage() {
    setSelectedPage(Math.max(1, page - 1))
  }

  function nextPage() {
    setSelectedPage(Math.min(pageCount, page + 1))
  }

  if (props.transactions.length === 0) {
    return <p>Operacijų nėra.</p>
  }

  return (
    <div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Kategorija</th>
              <th>Aprašymas</th>
              <th>Tipas</th>
              <th>Suma</th>
            </tr>
          </thead>
          <tbody>
            {visibleTransactions.map(function renderTransaction(transaction) {
              let typeName = 'Pajamos'

              if (transaction.type === 'expense') {
                typeName = 'Išlaidos'
              }

              return (
                <tr key={transaction.id}>
                  <td>{transaction.date.slice(0, 10)}</td>
                  <td>{transaction.category}</td>
                  <td>{transaction.description || '—'}</td>
                  <td>{typeName}</td>
                  <td>{formatMoney(transaction.amountCents)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <span>
          Rodoma {start + 1}–{start + visibleTransactions.length} iš{' '}
          {props.transactions.length}
        </span>
        <div className="button-row">
          <button type="button" disabled={page === 1} onClick={previousPage}>
            Ankstesnis
          </button>
          <span aria-live="polite">{page} / {pageCount}</span>
          <button type="button" disabled={page === pageCount} onClick={nextPage}>
            Kitas
          </button>
        </div>
      </div>
    </div>
  )
}
