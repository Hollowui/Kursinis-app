import { DashboardTransactions } from '../components/DashboardTransactions.jsx'
import { Summary } from '../components/Summary.jsx'
import { calculateSummary, formatMoney, getToday } from '../utils/finance.js'

export function DashboardPage(props) {
  const today = getToday()
  const monthNames = [
    'sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio',
    'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio',
  ]
  const monthName = today.slice(0, 4) + ' m. ' +
    monthNames[Number(today.slice(5, 7)) - 1]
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
      <p>Suvestinė iki {today} imtinai.</p>
      <section>
        <h2>Visų įrašų balansas iki šiandien</h2>
        <p>Visų laikotarpių įvestų pajamų ir išlaidų skirtumas, ne banko sąskaitos likutis.</p>
        <strong>{formatMoney(currentSummary.balance)}</strong>
      </section>
      <h2>{monthName} suvestinė</h2>
      <p>Šio mėnesio operacijos iki šiandien imtinai.</p>
      <Summary summary={monthlySummary} />

      <section>
        <h2>Sugeneruotos būsimos operacijos</h2>
        <p>Rodomi išsaugoti būsimi įrašai. Dar nesugeneruoti taisyklių mokėjimai čia nerodomi.</p>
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
