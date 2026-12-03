import { formatMoney } from '../utils/finance.js'

export function TransactionList(props) {
  let bulkActions = null

  if (props.canEdit && props.selectedIds.length > 0) {
    bulkActions = (
      <div className="bulk-actions">
        <strong>Pažymėta visuose puslapiuose: {props.selectedIds.length}</strong>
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
          aria-label="Pažymėti šio puslapio operacijas"
          checked={props.allVisibleSelected}
          onChange={props.toggleAllVisibleTransactions}
        />
      </th>
    )
    actionsHeader = <th>Veiksmai</th>
  }

  return (
    <section>
      <div className="section-title history-heading">
        <div>
          <h2>Operacijų istorija</h2>
          <p>
            Pagal filtrus rasta {props.filteredCount} iš {props.transactionCount} operacijų.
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
          <label>
            Nuo
            <input
              type="date"
              value={props.fromDate}
              max={props.toDate}
              onChange={props.changeFromDate}
            />
          </label>
          <label>
            Iki
            <input
              type="date"
              value={props.toDate}
              min={props.fromDate}
              onChange={props.changeToDate}
            />
          </label>
          <button type="button" className="secondary-button" onClick={props.clearFilters}>
            Išvalyti filtrus
          </button>
        </div>
      </div>

      {props.fromDate && props.toDate && props.fromDate > props.toDate && (
        <p className="message error">Pradžios data negali būti vėlesnė už pabaigos datą.</p>
      )}

      <p className="field-help">
        Rodoma po 10 operacijų. Viršutinė varnelė pažymi tik šio puslapio įrašus.
        Pakeitus filtrus žymėjimas išvalomas.
      </p>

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
      {props.filteredCount === 0 && <p>Pagal pasirinktus filtrus operacijų nėra.</p>}
      <div className="pagination">
        <span>
          Puslapis {props.pageData.page} iš {props.pageData.pageCount}
        </span>
        <div className="button-row">
          <button
            type="button"
            disabled={props.pageData.page === 1}
            onClick={props.previousPage}
          >
            Ankstesnis
          </button>
          <button
            type="button"
            disabled={props.pageData.page === props.pageData.pageCount}
            onClick={props.nextPage}
          >
            Kitas
          </button>
        </div>
      </div>
    </section>
  )
}
