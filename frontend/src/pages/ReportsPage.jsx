import { formatMoney } from '../utils/finance.js'

export function ReportsPage(props) {
  let reportContent = <p>Ataskaita kraunama.</p>

  if (props.report) {
    let categoryRows = (
      <tr>
        <td colSpan="2">Šį mėnesį išlaidų nėra.</td>
      </tr>
    )

    if (props.report.expensesByCategory.length > 0) {
      categoryRows = props.report.expensesByCategory.map(
        function renderCategory(category) {
          return (
            <tr key={category.category}>
              <td>{category.category}</td>
              <td>{formatMoney(category.amountCents)}</td>
            </tr>
          )
        },
      )
    }

    reportContent = (
      <div>
        <p>Operacijos iki šiandien (pagal operacijos datą).</p>
        <section className="summary">
          <div>
            <span>Pajamos</span>
            <strong>{formatMoney(props.report.incomeCents)}</strong>
          </div>
          <div>
            <span>Išlaidos</span>
            <strong>{formatMoney(props.report.expenseCents)}</strong>
          </div>
          <div>
            <span>Balansas</span>
            <strong>{formatMoney(props.report.balanceCents)}</strong>
          </div>
        </section>

        <section>
          <h2>Planuojama pasirinktam mėnesiui</h2>
          <p>Būsimos operacijos neįtraukiamos į aukščiau pateiktą suvestinę.</p>
          <p>Operacijų skaičius: {props.report.futureTransactionCount}</p>
          <p>Pajamos: {formatMoney(props.report.futureIncomeCents)}</p>
          <p>Išlaidos: {formatMoney(props.report.futureExpenseCents)}</p>
        </section>

        <section>
          <h2>Išlaidos pagal kategoriją</h2>
          <p>Operacijų skaičius: {props.report.transactionCount}</p>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Kategorija</th>
                  <th>Suma</th>
                </tr>
              </thead>
              <tbody>{categoryRows}</tbody>
            </table>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div>
      <div className="section-title">
        <div>
          <h2>Ataskaitos</h2>
          <p>Pasirinkto mėnesio finansinė suvestinė.</p>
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

      {reportContent}
    </div>
  )
}
