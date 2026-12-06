import { logoutUser } from '../api/auth.js'

// Placeholder home screen shown after a successful login/register.
// Replace this with your real dashboard — the user is authenticated at
// this point (the backend set the `token` cookie on login/register).
export default function Dashboard({ session, onLogout }) {
  return (
    <div className="dash">
      <div className="card dashCard">
        <div className="logo dark">🚗 AI&nbsp;Vehicle</div>
        <h2>✅ {session.message}</h2>
        <p className="sub">Signed in as <b>{session.name}</b>. Your session token is
          stored in the <code>token</code> cookie — the backend will read it on
          protected routes.</p>
        <p className="sub">This is a placeholder dashboard: build your real
          vehicle pages here.</p>
        <button className="submit" onClick={() => { logoutUser(); onLogout() }}>
          Log out
        </button>
      </div>
    </div>
  )
}
