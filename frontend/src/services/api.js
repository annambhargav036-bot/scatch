
const API = "http://localhost:3000"

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })

  const text = await response.text()

  if (!response.ok) {
    throw new Error(text || 'Something went wrong')
  }

  // Parse JSON when the backend returns JSON.
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export const registerUser = (userData) => {
  return apiRequest('/users/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  })
}

export const loginUser = (credentials) => {
  return apiRequest('/users/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  })
}

export const getUserProfile = () => {
  return apiRequest('/users/profile')
}

export const logoutUser = () => {
  return apiRequest('/users/logout')
}
export const getProducts = (page = 1, limit = 20) => {
  return apiRequest(`/products?page=${page}&limit=${limit}`)
}