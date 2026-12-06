import { useState } from 'react'
import './App.css'

const roles = [
  { id: 'tenant', title: 'Find a home', description: 'Browse, connect and rent' },
  { id: 'owner', title: 'List my property', description: 'Manage spaces and tenants' },
  { id: 'admin', title: 'Manage GharKhoj', description: 'Admin access uses securely provided sign-in credentials', restricted: true },
]

function App() {
  const [role, setRole] = useState('tenant')
  const [showPassword, setShowPassword] = useState(false)
  const [isSignIn, setIsSignIn] = useState(false)
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('Your account form is ready. Connect this form to the authentication API to continue.')
  }

  return (
    <main className="auth-page">
      <aside className="brand-panel">
        <a className="wordmark" href="#top" aria-label="GharKhoj home">Ghar<span>Khoj</span></a>
        <div className="brand-copy">
          <h1>One place. Every part<br className="desktop-break" /> of your rental journey.</h1>
          <p>Find your space. Connect with owners.<br />Feel at home from the very first step.</p>
        </div>
        <div className="brand-bottom">
          <div className="brand-card">
            <h2>Discover. Connect. Settle in.</h2>
            <p>From your first viewing to your next rent record,<br className="desktop-break" /> keep everything connected with GharKhoj.</p>
          </div>
          <span className="brand-caption">SMART RENTAL &amp; PROPERTY MANAGEMENT</span>
        </div>
      </aside>

      <section className="form-panel" id="top">
        <div className="form-wrap">
          <p className="eyebrow">WELCOME TO GHARKHOJ</p>
          <h2 className="form-title">{isSignIn ? 'Welcome back.' : <>A better rental journey<br className="desktop-break" /> starts here.</>}</h2>
          <p className="form-subtitle">{isSignIn ? 'Sign in to continue your rental journey.' : 'Create your account. Find your place.'}</p>

          <form onSubmit={handleSubmit}>
            {!isSignIn && <>
              <fieldset className="role-picker">
                <legend>I’m here to...</legend>
                <div className="role-options">
                  {roles.map((item) => (
                    <button
                      className={`role-card ${role === item.id ? 'selected' : ''}`}
                      key={item.id}
                      type="button"
                      disabled={item.restricted}
                      aria-pressed={role === item.id}
                      onClick={() => setRole(item.id)}
                    >
                      <span className="role-title">{item.title}</span>
                      {role === item.id && <span className="checkmark" aria-hidden="true">✓</span>}
                      <span className="role-description">{item.description}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="field-label">Full name<input name="name" autoComplete="name" placeholder="Your full name" required /></label>
            </>}

            <label className="field-label">Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
            <label className="field-label">Password
              <span className="password-wrap">
                <input type={showPassword ? 'text' : 'password'} name="password" autoComplete={isSignIn ? 'current-password' : 'new-password'} placeholder={isSignIn ? 'Enter your password' : 'Create a strong password'} minLength="8" required />
                <button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.2-2.2 3.2M6.2 6.2C4.2 7.4 2.9 9.5 2.5 12c.5 2.8 4 7 9.5 7 1 0 1.9-.2 2.7-.5" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>}
                </button>
              </span>
              {!isSignIn && <span className="hint">Use at least 8 characters with a number and a symbol.</span>}
            </label>

            {!isSignIn && <label className="terms"><input type="checkbox" required /><span>I agree to the <a href="#terms">Terms of service</a> and <a href="#privacy">Privacy policy</a>.</span></label>}
            <button className="submit-button" type="submit">{isSignIn ? 'Sign in' : 'Create account'} <span aria-hidden="true">→</span></button>
            {message && <p className="form-message" role="status">{message}</p>}
          </form>

          <p className="switch-auth">{isSignIn ? 'New to GharKhoj?' : 'Already have an account?'} <button type="button" onClick={() => { setIsSignIn(!isSignIn); setMessage('') }}>{isSignIn ? 'Create account' : 'Sign in'}</button></p>
          <p className="privacy-note">Your information is only used to support your rental journey.</p>
        </div>
      </section>
    </main>
  )
}

export default App
