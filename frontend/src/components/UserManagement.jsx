export function UserManagement(props) {
  if (!props.isAdmin) {
    return null
  }

  return (
    <section>
      <h2>Organizacijos vartotojai</h2>

      <form onSubmit={props.submitUser}>
        <label>
          El. paštas
          <input
            name="email"
            type="email"
            required
            value={props.form.email}
            onChange={props.changeForm}
          />
        </label>
        <label>
          Pradinis slaptažodis
          <input
            name="password"
            type="password"
            minLength="8"
            maxLength="72"
            required
            value={props.form.password}
            onChange={props.changeForm}
          />
        </label>
        <label>
          Rolė
          <select
            name="role"
            value={props.form.role}
            onChange={props.changeForm}
          >
            <option value="admin">Administratorius</option>
            <option value="member">Narys</option>
            <option value="viewer">Peržiūra</option>
          </select>
        </label>
        <button type="submit">Sukurti vartotoją</button>
      </form>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>El. paštas</th>
              <th>Rolė</th>
              <th>Būsena</th>
              <th>Veiksmai</th>
            </tr>
          </thead>
          <tbody>
            {props.users.map(function renderUser(user) {
              let status = 'Aktyvus'
              let activeButtonText = 'Išjungti'

              if (!user.active) {
                status = 'Išjungtas'
                activeButtonText = 'Įjungti'
              }

              return (
                <tr key={user.id}>
                  <td>{user.email}</td>
                  <td>
                    <select
                      aria-label={'Keisti rolę: ' + user.email}
                      data-user-id={user.id}
                      value={user.role}
                      onChange={props.changeUserRole}
                    >
                      <option value="admin">Administratorius</option>
                      <option value="member">Narys</option>
                      <option value="viewer">Peržiūra</option>
                    </select>
                  </td>
                  <td>{status}</td>
                  <td>
                    <button
                      type="button"
                      data-user-id={user.id}
                      data-user-active={String(user.active)}
                      onClick={props.toggleUserActive}
                    >
                      {activeButtonText}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
