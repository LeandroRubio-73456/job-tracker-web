const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status = 500, errors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function payloadMessage(payload, fallback) {
  if (payload?.message) return payload.message

  const firstError = payload?.errors
    ? Object.values(payload.errors).flat().find(Boolean)
    : null

  return firstError || fallback
}

export async function apiRequest(path, { method = 'GET', body, token, headers = {} } = {}) {
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('No se pudo conectar con la API. Revisa que el servidor esté encendido.', 0)
  }

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  let payload = null

  if (contentType.includes('application/json')) {
    payload = await response.json()
  } else {
    payload = await response.text()
  }

  if (!response.ok) {
    throw new ApiError(
      payloadMessage(payload, 'No se pudo completar la solicitud.'),
      response.status,
      payload?.errors || {},
    )
  }

  return payload
}

export function apiErrorMessage(error, fallback = 'No se pudo completar la solicitud.') {
  if (!error) return fallback

  if (error.errors) {
    const firstError = Object.values(error.errors).flat().find(Boolean)
    if (firstError) return firstError
  }

  return error.message || fallback
}

export function validationErrors(error) {
  return error?.errors || {}
}

export function firstValidationError(errors, field) {
  const value = errors?.[field]

  if (Array.isArray(value)) return value[0] || ''
  if (typeof value === 'string') return value
  return ''
}

