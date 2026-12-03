import { formatMoney } from '../utils/finance.js'

export function Summary(props) {
  return (
    <section className="summary">
      <div>
        <span>Pajamos</span>
        <strong>{formatMoney(props.summary.income)}</strong>
      </div>
      <div>
        <span>Išlaidos</span>
        <strong>{formatMoney(props.summary.expense)}</strong>
      </div>
      <div>
        <span>Balansas</span>
        <strong>{formatMoney(props.summary.balance)}</strong>
      </div>
    </section>
  )
}
