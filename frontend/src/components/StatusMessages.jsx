export function StatusMessages(props) {
  let successMessage = null
  let errorMessage = null

  if (props.message) {
    successMessage = <p className="message success">{props.message}</p>
  }

  if (props.error) {
    errorMessage = <p className="message error">{props.error}</p>
  }

  return (
    <div>
      {successMessage}
      {errorMessage}
    </div>
  )
}
