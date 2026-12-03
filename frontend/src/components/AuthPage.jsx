export function AuthPage(props) {
  let loginButtonClass = ''
  let registerButtonClass = 'active'
  let form
  let demoUsers = null

  if (props.authMode === 'login') {
    loginButtonClass = 'active'
    registerButtonClass = ''

    form = (
      <form onSubmit={props.submitLogin}>
        <label>
          El. paštas
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            value={props.loginForm.email}
            onChange={props.changeLoginForm}
          />
        </label>

        <label>
          Slaptažodis
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={props.loginForm.password}
            onChange={props.changeLoginForm}
          />
        </label>

        <button type="submit">Prisijungti</button>
      </form>
    )

    demoUsers = (
      <div className="demo-users">
        <strong>Demonstraciniai naudotojai</strong>
        <span>admin-a@budget.local – administratorius</span>
        <span>viewer-a@budget.local – peržiūra</span>
        <span>admin-b@budget.local – administratorius</span>
      </div>
    )
  } else {
    form = (
      <form onSubmit={props.submitRegistration}>
        <label>
          Organizacijos pavadinimas
          <input
            name="organizationName"
            minLength="2"
            maxLength="100"
            required
            value={props.registrationForm.organizationName}
            onChange={props.changeRegistrationForm}
          />
        </label>

        <label>
          El. paštas
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            value={props.registrationForm.email}
            onChange={props.changeRegistrationForm}
          />
        </label>

        <label>
          Slaptažodis
          <input
            name="password"
            type="password"
            minLength="8"
            maxLength="72"
            autoComplete="new-password"
            required
            value={props.registrationForm.password}
            onChange={props.changeRegistrationForm}
          />
        </label>

        <label>
          Pakartokite slaptažodį
          <input
            name="passwordConfirmation"
            type="password"
            minLength="8"
            maxLength="72"
            autoComplete="new-password"
            required
            value={props.registrationForm.passwordConfirmation}
            onChange={props.changeRegistrationForm}
          />
        </label>

        <button type="submit">Sukurti paskyrą</button>
      </form>
    )
  }

  let errorMessage = null

  if (props.authError) {
    errorMessage = <p className="message error">{props.authError}</p>
  }

  return (
    <main className="auth-page">
      <section className="auth-box">
        <div className="auth-brand">
          <div>
            <h1>Budget Tracker</h1>
          </div>
        </div>

        <div className="auth-tabs">
          <button
            className={loginButtonClass}
            type="button"
            data-auth-mode="login"
            onClick={props.changeAuthMode}
          >
            Prisijungti
          </button>
          <button
            className={registerButtonClass}
            type="button"
            data-auth-mode="register"
            onClick={props.changeAuthMode}
          >
            Registruotis
          </button>
        </div>

        {errorMessage}
        {form}
        {demoUsers}
      </section>
    </main>
  )
}
