import { formatMoney } from '../utils/finance.js'

export function TransactionList(props) {
  let bulkActions = null

  if (props.canEdit && props.selectedIds.length > 0) {
    bulkActions = (
      <div className="bulk-actions">
        <strong>Pažymėta: {props.selectedIds.length}</strong>
        <button type="button" onClick={props.removeSelectedTransactions}>
          Ištrinti pažymėtas
        </button>
      </div>
    )
  }

  let selectionHeader = null
  let actionsHeader = null

  if (props.canEdit) {
    selectionHeader = (
      <th>
        <input
          type="checkbox"
          aria-label="Pažymėti visas matomas operacijas"
          checked={props.allVisibleSelected}
          onChange={props.toggleAllVisibleTransactions}
        />
      </th>
    )
    actionsHeader = <th>Veiksmai</th>
  }

  return (
    <section>
      <div className="section-title">
        <div>
          <h2>Operacijų istorija</h2>
          <p>
            Rodoma {props.visibleTransactions.length} iš{' '}
            {props.transactionCount}
          </p>
        </div>

        <div className="filters">
          <select
            aria-label="Filtruoti pagal tipą"
            value={props.typeFilter}
            onChange={props.changeTypeFilter}
          >
            <option value="all">Visi tipai</option>
            <option value="income">Pajamos</option>
            <option value="expense">Išlaidos</option>
          </select>
          <input
            aria-label="Filtruoti pagal kategoriją"
            placeholder="Ieškoti kategorijos"
            value={props.categoryFilter}
            onChange={props.changeCategoryFilter}
          />
        </div>
      </div>

      {bulkActions}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              {selectionHeader}
              <th>Data</th>
              <th>Tipas</th>
              <th>Kategorija</th>
              <th>Aprašymas</th>
              <th>Suma</th>
              {actionsHeader}
            </tr>
          </thead>
          <tbody>
            {props.visibleTransactions.map(
              function renderTransaction(transaction) {
                let transactionType = 'Pajamos'
                let description = transaction.description
                let selectionCell = null
                let actionsCell = null

                if (transaction.type === 'expense') {
                  transactionType = 'Išlaidos'
                }

                if (!description) {
                  description = '-'
                }

                if (props.canEdit) {
                  selectionCell = (
                    <td>
                      <input
                        type="checkbox"
                        aria-label="Pažymėti operaciją"
                        data-transaction-id={transaction.id}
                        checked={props.selectedIds.includes(transaction.id)}
                        onChange={props.toggleTransactionSelection}
                      />
                    </td>
                  )

                  actionsCell = (
                    <td>
                      <div className="button-row">
                        <button
                          type="button"
                          data-transaction-id={transaction.id}
                          onClick={props.startEditingTransaction}
                        >
                          Redaguoti
                        </button>
                        <button
                          type="button"
                          data-transaction-id={transaction.id}
                          onClick={props.removeTransaction}
                        >
                          Trinti
                        </button>
                      </div>
                    </td>
                  )
                }

                return (
                  <tr key={transaction.id}>
                    {selectionCell}
                    <td>{transaction.date.slice(0, 10)}</td>
                    <td>{transactionType}</td>
                    <td>{transaction.category}</td>
                    <td>{description}</td>
                    <td>{formatMoney(transaction.amountCents)}</td>
                    {actionsCell}
                  </tr>
                )
              },
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
