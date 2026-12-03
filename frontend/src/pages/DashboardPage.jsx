import { DashboardTransactions } from '../components/DashboardTransactions.jsx'
import { Summary } from '../components/Summary.jsx'
import { calculateSummary, formatMoney, getToday } from '../utils/finance.js'

export function DashboardPage(props) {
  const today = getToday()
  const currentTransactions = props.transactions.filter(function isCurrent(transaction) {
    return transaction.date.slice(0, 10) <= today
  })
  const monthlyTransactions = currentTransactions.filter(function isThisMonth(transaction) {
    return transaction.date.slice(0, 7) === today.slice(0, 7)
  })
  const futureTransactions = props.transactions.filter(function isFuture(transaction) {
    return transaction.date.slice(0, 10) > today
  })
  const currentSummary = calculateSummary(currentTransactions)
  const monthlySummary = calculateSummary(monthlyTransactions)
  const futureSummary = calculateSummary(futureTransactions)

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Suvestinė iki {today} imtinai. Operacijos atskiriamos pagal datą.</p>
      <section>
        <h2>Dabartinis balansas</h2>
        <p>Visų pajamų ir išlaidų iki šiandien skirtumas.</p>
        <strong>{formatMoney(currentSummary.balance)}</strong>
      </section>
      <h2>Šis mėnuo iki šiandien</h2>
      <Summary summary={monthlySummary} />

      <section>
        <h2>Būsimos operacijos</h2>
        <p>Planuojamos pajamos: {formatMoney(futureSummary.income)}</p>
        <p>Planuojamos išlaidos: {formatMoney(futureSummary.expense)}</p>
        <DashboardTransactions transactions={futureTransactions.slice().reverse()} />
      </section>

      <section>
        <h2>Naujausios operacijos</h2>
        <DashboardTransactions transactions={currentTransactions} />
      </section>
    </div>
  )
}
