import { formatMoney } from '../utils/finance.js'
import { BudgetChart } from '../components/BudgetChart.jsx'

export function BudgetsPage(props) {
  let budgetForm = null

  if (props.canEdit) {
    budgetForm = (
      <section>
        <h2>Nustatyti kategorijos biudžetą</h2>
        <form onSubmit={props.submitBudget}>
          <label>
            Kategorija
            <input
              name="category"
              required
              value={props.form.category}
              onChange={props.changeForm}
            />
          </label>
          <label>
            Limitas (EUR)
            <input
              name="limit"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={props.form.limit}
              onChange={props.changeForm}
            />
          </label>
          <button type="submit">Išsaugoti biudžetą</button>
        </form>
      </section>
    )
  }

  let budgetRows = (
    <tr>
      <td colSpan="5">Šiam mėnesiui biudžetų nėra.</td>
    </tr>
  )

  if (props.budgets.length > 0) {
    budgetRows = props.budgets.map(function renderBudget(budget) {
      let actions = null

      if (props.canEdit) {
        actions = (
          <td>
            <button
              type="button"
              data-budget-id={budget.id}
              onClick={props.removeBudget}
            >
              Trinti
            </button>
          </td>
        )
      }

      return (
        <tr key={budget.id}>
          <td>{budget.category}</td>
          <td>{formatMoney(budget.limitCents)}</td>
          <td>{formatMoney(budget.spentCents)}</td>
          <td>{formatMoney(budget.remainingCents)}</td>
          {actions}
        </tr>
      )
    })
  }

  let actionsHeader = null

  if (props.canEdit) {
    actionsHeader = <th>Veiksmai</th>
  }

  return (
    <div>
      <div className="section-title">
        <div>
          <h2>Biudžetai</h2>
          <p>Planuokite kategorijų išlaidų limitus.</p>
        </div>
        <label>
          Mėnuo
          <input
            type="month"
            value={props.month}
            onChange={props.changeMonth}
          />
        </label>
      </div>

      {budgetForm}

      <BudgetChart budgets={props.budgets} />

      <section>
        <h2>Mėnesio biudžetai</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Kategorija</th>
                <th>Limitas</th>
                <th>Išleista</th>
                <th>Likutis</th>
                {actionsHeader}
              </tr>
            </thead>
            <tbody>{budgetRows}</tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
