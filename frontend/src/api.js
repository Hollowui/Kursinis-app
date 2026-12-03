const SESSION_KEY = 'budget-tracker-session'

export function readSession() {
  const savedSession = sessionStorage.getItem(SESSION_KEY)

  if (!savedSession) {
    return null
  }

  try {
    return JSON.parse(savedSession)
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function saveSession(session) {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(session),
  )
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
}

export async function apiRequest(path, options) {
  const requestOptions = options || {}
  const headers = {
    ...requestOptions.headers,
  }
  const session = readSession()

  if (session && session.accessToken) {
    headers.authorization = 'Bearer ' + session.accessToken
  }

  const response = await fetch(path, {
    ...requestOptions,
    headers: headers,
  })
  let data = null

  if (response.status !== 204) {
    data = await response.json()
  }

  if (!response.ok) {
    throw new Error(data.error || 'Užklausa nepavyko')
  }

  return data
}
