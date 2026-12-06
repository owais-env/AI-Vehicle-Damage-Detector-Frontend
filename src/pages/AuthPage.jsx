import { useState } from 'react'
import { loginUser, registerUser } from '../api/auth.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Field({ label, error, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input className={error ? 'input error' : 'input'} {...props} />
      {error && <small className="fieldError">{error}</small>}
    </label>
  )
}

export default function AuthPage({ onSuccess }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ username: '', email: '', identifier: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [notice, setNotice] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: '' }) }
  const switchMode = (m) => { setMode(m); setServerError(''); setErrors({}) }

  function validate() {
    const e = {}
    if (mode === 'register') {
      if (form.username.trim().length < 3) e.username = 'Username must be at least 3 characters'
      if (!EMAIL_RE.test(form.email)) e.email = 'Enter a valid email address'
      if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
      if (form.confirm !== form.password) e.confirm = 'Passwords do not match'
    } else {
      if (!form.identifier.trim()) e.identifier = 'Enter your username or email'
      if (!form.password) e.password = 'Enter your password'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    setServerError(''); setNotice('')
    if (!validate()) return
    setLoading(true)
    try {
      if (mode === 'register') {
        const data = await registerUser({
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        })
        // Backend registers AND logs you in (it sets the token cookie too)
        onSuccess({ message: data.message, name: form.username.trim() })
      } else {
        const data = await loginUser({ identifier: form.identifier.trim(), password: form.password })
        onSuccess({ message: data.message, name: form.identifier.trim() })
      }
    } catch (err) {
      if (err.status === 409) setServerError('An account with that username or email already exists. Try signing in instead.')
      else if (err.status === 401) setServerError('Invalid credentials — check your username/email and password.')
      else setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="authShell">
      {/* Left — branding panel */}
      <aside className="brand">
        <div className="logo">🚗 AI&nbsp;Vehicle</div>
        <h1>Drive smarter,<br />log in faster.</h1>
        <p>Your AI Vehicle dashboard — vehicle insights, trips and smart
          diagnostics, all behind one secure sign-in.</p>
        <ul className="brandPoints">
          <li>🔐 JWT session, stored in a secure cookie</li>
          <li>⚡ Instant sign-in with username <i>or</i> email</li>
          <li>🛡️ Passwords hashed with bcrypt on the server</li>
        </ul>
        <div className="road"><div className="car">🚙</div></div>
      </aside>

      {/* Right — form card */}
      <main className="formSide">
        <div className="card">
          <div className="tabs" role="tablist">
            <button className={mode === 'login' ? 'tab active' : 'tab'}
              onClick={() => switchMode('login')} type="button">Sign In</button>
            <button className={mode === 'register' ? 'tab active' : 'tab'}
              onClick={() => switchMode('register')} type="button">Create Account</button>
          </div>

          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="sub">{mode === 'login'
            ? 'Sign in to continue to AI Vehicle.'
            : 'Register once — you will be signed in automatically.'}</p>

          {serverError && <div className="alert error" role="alert">⚠️ {serverError}</div>}
          {notice && <div className="alert ok" role="status">✅ {notice}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' ? (
              <>
                <Field label="Username" placeholder="e.g. muhammad"
                  autoComplete="username" value={form.username}
                  onChange={set('username')} error={errors.username} />
                <Field label="Email" type="email" placeholder="you@example.com"
                  autoComplete="email" value={form.email}
                  onChange={set('email')} error={errors.email} />
              </>
            ) : (
              <Field label="Username or Email" placeholder="your username or email"
                autoComplete="username" value={form.identifier}
                onChange={set('identifier')} error={errors.identifier} />
            )}

            <label className="field">
              <span>Password</span>
              <div className="passwordWrap">
                <input className={errors.password ? 'input error' : 'input'}
                  type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={form.password} onChange={set('password')} />
                <button type="button" className="eye" onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.password && <small className="fieldError">{errors.password}</small>}
            </label>

            {mode === 'register' && (
              <Field label="Confirm Password" type={showPassword ? 'text' : 'password'}
                placeholder="Repeat your password" autoComplete="new-password"
                value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
            )}

            <button className="submit" type="submit" disabled={loading}>
              {loading
                ? <><span className="spinner" /> {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
                : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <p className="switchLine">
            {mode === 'login' ? (
              <>New to AI Vehicle? <button type="button" className="link" onClick={() => switchMode('register')}>Create an account</button></>
            ) : (
              <>Already registered? <button type="button" className="link" onClick={() => switchMode('login')}>Sign in</button></>
            )}
          </p>
          <p className="apiNote">Connected to <code>POST /api/auth/{mode === 'login' ? 'login' : 'register'}</code> · localhost:8080</p>
        </div>
      </main>
    </div>
  )
}
