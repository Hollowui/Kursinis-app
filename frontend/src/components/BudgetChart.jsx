import { formatMoney } from '../utils/finance.js'

export function BudgetChart(props) {
  if (props.budgets.length === 0) {
    return null
  }

  return (
    <section>
      <h2>Biudžeto panaudojimas</h2>
      <p>Juosta rodo, kokia kategorijos limito dalis jau išleista.</p>
      <div className="budget-chart">
        {props.budgets.map(function renderBar(budget) {
          let percentage = 0

          if (budget.limitCents > 0) {
            percentage = Math.round(
              budget.spentCents / budget.limitCents * 100,
            )
          }

          let barClass = 'budget-bar'
          let remainingText = 'Liko: ' + formatMoney(budget.remainingCents)

          if (budget.remainingCents < 0) {
            barClass = 'budget-bar over-budget'
            remainingText = 'Viršyta: ' + formatMoney(-budget.remainingCents)
          }

          return (
            <div className={barClass} key={budget.id}>
              <div className="chart-label">
                <strong>{budget.category}</strong>
                <span>{percentage}% panaudota</span>
              </div>
              <progress
                max={budget.limitCents}
                value={Math.min(budget.spentCents, budget.limitCents)}
                aria-label={budget.category + ': ' + percentage + '% panaudota'}
              />
              <div className="chart-label">
                <span>
                  {formatMoney(budget.spentCents)} iš{' '}
                  {formatMoney(budget.limitCents)}
                </span>
                <strong>{remainingText}</strong>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
