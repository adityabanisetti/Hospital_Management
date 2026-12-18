const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

async function apiRequest(path, { method = 'GET', token, body } = {}) {
  const headers = {
    Accept: 'application/json',
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    const networkError = new Error(
      `Unable to reach the MediConnect backend at ${API_BASE_URL}. Ensure the Express server is running.`
    )
    networkError.status = 0
    throw networkError
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    // Non-JSON response body
  }

  if (!response.ok) {
    const apiError = new Error(
      data?.message || `Request failed with status ${response.status}`
    )
    apiError.status = response.status
    apiError.data = data
    throw apiError
  }

  return data
}

export function checkBackendHealth() {
  return apiRequest('/api/health')
}

export function registerPatientProfile({ idToken, full_name, phone }) {
  const payload = { full_name }
  if (phone) {
    payload.phone = phone
  }

  return apiRequest('/api/auth/register', {
    method: 'POST',
    token: idToken,
    body: payload,
  })
}

export function fetchCurrentUserProfile(idToken) {
  return apiRequest('/api/auth/me', {
    method: 'GET',
    token: idToken,
  })
}

// Phase 2 Patient Portal Endpoints (awaiting backend implementation)
export function fetchPatientAppointments(idToken) {
  return apiRequest('/api/appointments/my', {
    method: 'GET',
    token: idToken,
  })
}

export function createPatientAppointment(idToken, payload) {
  return apiRequest('/api/appointments', {
    method: 'POST',
    token: idToken,
    body: payload,
  })
}

export function fetchPatientPrescriptions(idToken) {
  return apiRequest('/api/prescriptions/my', {
    method: 'GET',
    token: idToken,
  })
}

export function fetchPatientMedicalHistory(idToken) {
  return apiRequest('/api/medical-history/my', {
    method: 'GET',
    token: idToken,
  })
}

export { API_BASE_URL }
