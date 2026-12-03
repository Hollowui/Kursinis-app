import { formatMoney } from '../utils/finance.js'

export function RecurringRules(props) {
  let generateControls = null

  if (props.canEdit) {
    generateControls = (
      <div className="button-row">
        <label>
          Generuoti iki
          <input
            aria-label="Generuoti iki datos"
            type="date"
            value={props.throughDate}
            onChange={props.changeThroughDate}
          />
        </label>
        <button type="button" onClick={props.generateTransactions}>
          Generuoti
        </button>
      </div>
    )
  }

  let rulesContent

  if (props.rules.length === 0) {
    rulesContent = <p>Periodinių taisyklių dar nėra.</p>
  } else {
    let actionsHeader = null

    if (props.canEdit) {
      actionsHeader = <th>Veiksmai</th>
    }

    rulesContent = (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Kategorija</th>
              <th>Aprašymas</th>
              <th>Suma</th>
              <th>Dažnis</th>
              <th>Kita data</th>
              {actionsHeader}
            </tr>
          </thead>
          <tbody>
            {props.rules.map(function renderRule(rule) {
              let actions = null

              if (props.canEdit) {
                actions = (
                  <td>
                    <div className="button-row">
                      <button
                        type="button"
                        data-rule-id={rule.id}
                        onClick={props.removeRuleTransactions}
                      >
                        Trinti operacijas
                      </button>
                      <button
                        type="button"
                        data-rule-id={rule.id}
                        onClick={props.removeRule}
                      >
                        Trinti taisyklę
                      </button>
                    </div>
                  </td>
                )
              }

              return (
                <tr key={rule.id}>
                  <td>{rule.category}</td>
                  <td>{rule.description || '—'}</td>
                  <td>{formatMoney(rule.amountCents)}</td>
                  <td>{rule.frequency}</td>
                  <td>{rule.nextOccurrenceDate}</td>
                  {actions}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <section>
      <div className="section-title">
        <div>
          <h2>Periodinės taisyklės</h2>
          <p>Generuokite operacijas iki pasirinktos datos.</p>
        </div>
        {generateControls}
      </div>

      {rulesContent}
    </section>
  )
}
