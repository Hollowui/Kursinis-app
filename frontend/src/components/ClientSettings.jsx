export function ClientSettings(props) {
  const frequencies = props.settings.allowedRecurringFrequencies
  let saveButton = null

  if (props.isAdmin) {
    saveButton = (
      <button type="button" onClick={props.saveSettings}>
        Išsaugoti
      </button>
    )
  }

  return (
    <section>
      <h2>Periodinių operacijų nustatymai</h2>
      <p>Nustatymai galioja tik {props.clientName}.</p>

      <div className="checkbox-row">
        <label>
          <input
            type="checkbox"
            value="weekly"
            checked={frequencies.includes('weekly')}
            disabled={!props.isAdmin}
            onChange={props.changeFrequency}
          />
          Kas savaitę
        </label>
        <label>
          <input
            type="checkbox"
            value="monthly"
            checked={frequencies.includes('monthly')}
            disabled={!props.isAdmin}
            onChange={props.changeFrequency}
          />
          Kas mėnesį
        </label>
        <label>
          <input
            type="checkbox"
            value="yearly"
            checked={frequencies.includes('yearly')}
            disabled={!props.isAdmin}
            onChange={props.changeFrequency}
          />
          Kas metus
        </label>
      </div>

      {saveButton}
    </section>
  )
}
