import { getRoleName } from '../utils/finance.js'

export function AppHeader(props) {
  const roleName = getRoleName(props.session.user.role)

  return (
    <header>
      <div>
        <h1>Budget Tracker</h1>
        <p>Asmeninių finansų valdymas</p>
      </div>

      <div className="account-info">
        <strong>{props.session.user.client.name}</strong>
        <span>{props.session.user.email}</span>
        <span>Rolė: {roleName}</span>
        <button type="button" onClick={props.logout}>
          Atsijungti
        </button>
      </div>
    </header>
  )
}
