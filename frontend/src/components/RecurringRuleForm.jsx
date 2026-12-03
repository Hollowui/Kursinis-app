export function RecurringRuleForm(props) {
  if (!props.canEdit) {
    return null
  }

  const frequencies = props.allowedFrequencies

  return (
    <section>
      <h2>Nauja periodinė taisyklė</h2>
      <p className="field-help">
        Išsaugoję taisyklę pasirinkite datą ir paspauskite „Generuoti“ žemiau.
      </p>

      <form onSubmit={props.submitRule}>
        <label>
          Tipas
          <select
            name="type"
            value={props.form.type}
            onChange={props.changeForm}
          >
            <option value="expense">Išlaidos</option>
            <option value="income">Pajamos</option>
          </select>
        </label>

        <label>
          Suma (EUR)
          <input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={props.form.amount}
            onChange={props.changeForm}
          />
        </label>

        <label>
          Kategorija
          <input
            name="category"
            list="category-suggestions"
            required
            value={props.form.category}
            onChange={props.changeForm}
          />
        </label>

        <label>
          Aprašymas
          <input
            name="description"
            value={props.form.description}
            onChange={props.changeForm}
          />
        </label>

        <label>
          Dažnis
          <select
            name="frequency"
            value={props.form.frequency}
            onChange={props.changeForm}
          >
            <option
              value="weekly"
              disabled={!frequencies.includes('weekly')}
            >
              Kas savaitę
            </option>
            <option
              value="monthly"
              disabled={!frequencies.includes('monthly')}
            >
              Kas mėnesį
            </option>
            <option
              value="yearly"
              disabled={!frequencies.includes('yearly')}
            >
              Kas metus
            </option>
          </select>
        </label>

        <label>
          Pradžios data
          <input
            name="startDate"
            type="date"
            required
            value={props.form.startDate}
            onChange={props.changeForm}
          />
        </label>

        <label>
          Pabaigos data (nebūtina)
          <input
            name="endDate"
            type="date"
            value={props.form.endDate}
            onChange={props.changeForm}
          />
        </label>

        <button type="submit">Sukurti taisyklę</button>
      </form>
    </section>
  )
}
