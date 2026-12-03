export function Navigation(props) {
  function getButtonClass(pageName) {
    if (props.activePage === pageName) {
      return 'active'
    }

    return ''
  }

  return (
    <nav>
      <button
        className={getButtonClass('dashboard')}
        type="button"
        data-page="dashboard"
        onClick={props.changePage}
      >
        Dashboard
      </button>
      <button
        className={getButtonClass('transactions')}
        type="button"
        data-page="transactions"
        onClick={props.changePage}
      >
        Operacijos
      </button>
      <button
        className={getButtonClass('budgets')}
        type="button"
        data-page="budgets"
        onClick={props.changePage}
      >
        Biudžetai
      </button>
      <button
        className={getButtonClass('recurring')}
        type="button"
        data-page="recurring"
        onClick={props.changePage}
      >
        Periodinės operacijos
      </button>
      <button
        className={getButtonClass('reports')}
        type="button"
        data-page="reports"
        onClick={props.changePage}
      >
        Ataskaitos
      </button>
      <button
        className={getButtonClass('settings')}
        type="button"
        data-page="settings"
        onClick={props.changePage}
      >
        Nustatymai
      </button>
    </nav>
  )
}
