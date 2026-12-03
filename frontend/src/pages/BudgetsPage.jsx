import { formatMoney } from '../utils/finance.js'
import { BudgetChart } from '../components/BudgetChart.jsx'

export function BudgetsPage(props) {
  let budgetForm = null
  let formTitle = 'Nustatyti kategorijos biudžetą'
  let submitText = 'Išsaugoti biudžetą'
  let cancelButton = null

  if (props.editingBudgetId) {
    formTitle = 'Redaguoti kategorijos biudžetą'
    submitText = 'Išsaugoti pakeitimus'
    cancelButton = (
      <button type="button" className="secondary-button" onClick={props.cancelEditingBudget}>
        Atšaukti
      </button>
    )
  }

  if (props.canEdit) {
    budgetForm = (
      <section>
        <h2>{formTitle}</h2>
        <p className="field-help">
          Pasirinkite naudotą kategoriją iš pasiūlymų arba įrašykite naują.
          Tos pačios kategorijos limitas šiame mėnesyje atnaujinamas.
        </p>
        <form onSubmit={props.submitBudget}>
          <label>
            Kategorija
            <input
              name="category"
              list="category-suggestions"
              readOnly={Boolean(props.editingBudgetId)}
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
          <div className="button-row">
            <button type="submit">{submitText}</button>
            {cancelButton}
          </div>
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
            <div className="button-row">
              <button
                type="button"
                data-budget-id={budget.id}
                onClick={props.startEditingBudget}
              >
                Redaguoti
              </button>
              <button
                type="button"
                data-budget-id={budget.id}
                onClick={props.removeBudget}
              >
                Trinti
              </button>
            </div>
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
