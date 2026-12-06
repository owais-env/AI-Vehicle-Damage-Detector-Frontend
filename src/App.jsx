import { useState } from 'react'
import AuthPage from './pages/AuthPage.jsx'
import Dashboard from './pages/Dashboard.jsx'

export default function App() {
  const [session, setSession] = useState(null) // { message, name } after login/register
  return session
    ? <Dashboard session={session} onLogout={() => setSession(null)} />
    : <AuthPage onSuccess={setSession} />
}
