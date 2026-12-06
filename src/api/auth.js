// src/api/auth.js
// API layer for the Express backend in backend.txt:
//
//   POST /api/auth/register  { username, email, password }
//       201 { message: "User Registered Successfully" }  + sets `token` cookie
//       409 { message: "User Already Exists" }
//
//   POST /api/auth/login     { username, email, password }
//       200 { message: "User logged in Successfully" }   + sets `token` cookie
//       401 { message: "Invalid Credentials" }
//
// The JWT comes back ONLY as a cookie (never in the JSON body), so every
// request uses credentials: 'include' — otherwise the browser won't store it.

const API_BASE = import.meta.env.VITE_API_BASE_URL || '' // '' = use the Vite dev proxy

async function post(path, body) {
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // store / send the `token` cookie
      body: JSON.stringify(body),
    })
  } catch {
    // fetch only rejects on network failure (server down, CORS, offline…)
    throw new Error('Could not reach the server. Is the backend running on port 8080?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data // { message }
}

export function registerUser({ username, email, password }) {
  return post('/api/auth/register', { username, email, password })
}

export function loginUser({ identifier, password }) {
  // The backend looks the user up with  $or: [{ username }, { email }]  and
  // expects both fields in the body. Sending the typed identifier as BOTH
  // username and email lets the user sign in with either one, from one field.
  return post('/api/auth/login', { username: identifier, email: identifier, password })
}

export function logoutUser() {
  // The backend has no /logout route. The `token` cookie is not httpOnly in
  // this backend, so the client can expire it directly.
  document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
}
