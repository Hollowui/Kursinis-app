export function TransactionForm(props) {
  if (!props.canEdit) {
    return null
  }

  let title = 'Nauja operacija'
  let submitText = 'Pridėti operaciją'
  let cancelButton = null

  if (props.editingTransactionId) {
    title = 'Redaguoti operaciją'
    submitText = 'Išsaugoti'
    cancelButton = (
      <button type="button" onClick={props.cancelEditing}>
        Atšaukti
      </button>
    )
  }

  return (
    <section>
      <h2>{title}</h2>
      <p className="field-help">
        Operacija į balansą patenka atėjus jos datai. Mokėjimo atlikimas atskirai netvirtinamas.
      </p>

      <form onSubmit={props.submitTransaction}>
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
          Data
          <input
            name="date"
            type="date"
            required
            value={props.form.date}
            onChange={props.changeForm}
          />
        </label>

        <div className="button-row">
          <button type="submit">{submitText}</button>
          {cancelButton}
        </div>
      </form>
    </section>
  )
}
