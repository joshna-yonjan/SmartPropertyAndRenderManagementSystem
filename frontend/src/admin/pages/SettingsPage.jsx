import { useRef, useState } from 'react'
import { Bell, BrainCircuit, Camera, History, House, Settings, Shield, SlidersHorizontal, UserRound } from 'lucide-react'
import { choices, defaults, descriptions, loadSettings, persistSettings, sections, switches } from '../data/settingsMockData.js'
import SettingsActivity from './SettingsActivity.jsx'

const icons = [UserRound, Settings, Bell, Shield, SlidersHorizontal, BrainCircuit, History]
const profile = ['First name', 'Last name', 'Email', 'Phone']
const general = ['Platform name', 'Platform description']

function PasswordPreview() {
  const [visible, setVisible] = useState(false)
  const [strength, setStrength] = useState(0)
  const [mismatch, setMismatch] = useState(false)
  const next = useRef(null)
  const confirm = useRef(null)

  function check() {
    const value = next.current.value
    setStrength(!value ? 0 : value.length < 8 ? 1 : value.length >= 12 && /\d/.test(value) && /[^a-z0-9]/i.test(value) ? 3 : 2)
    setMismatch(Boolean(confirm.current.value && confirm.current.value !== value))
  }

  return <section className="settings-preview">
    <h4>Password change preview</h4>
    <p>Use sample text only. These fields cannot submit or change a password.</p>
    <div className="settings-grid">
      {['Current password', 'New password', 'Confirm password'].map((label, i) =>
        <label key={label}>{label}
          <input ref={[null, next, confirm][i]} type={visible ? 'text' : 'password'} autoComplete="off" onInput={check} />
        </label>)}
    </div>
    <div className="settings-row">
      <button type="button" className="admin-button admin-button-secondary" onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'Show'} passwords</button>
      <span aria-live="polite">Strength · {['Empty', 'Weak', 'Moderate', 'Strong'][strength]} <meter aria-label="Password strength" min="0" max="3" value={strength} /></span>
    </div>
    {mismatch && <p role="alert">Passwords do not match.</p>}
  </section>
}

export default function SettingsPage() {
  const [tab, setTab] = useState(0)
  const [saved, setSaved] = useState(loadSettings)
  const [draft, setDraft] = useState(saved)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const dirty = Object.keys(saved).some(key => draft[key] !== saved[key])
  const textFields = tab === 0 ? profile : tab === 1 ? general : []
  const dropdowns = choices[tab] || {}
  const toggles = switches[tab] || []

  function edit(values, notice = '') {
    setDraft(values)
    setError('')
    setMessage(notice)
  }
  function change(key, value) {
    edit({ ...draft, [key]: value })
  }
  function navigate(index) {
    if (index === tab || (dirty && !window.confirm('Discard unsaved changes and switch sections?'))) return
    edit(saved)
    setTab(index)
  }
  function reset() {
    if (!window.confirm('Restore defaults for this section? Save changes to keep them.')) return
    const keys = [...textFields, ...Object.keys(dropdowns), ...toggles]
    if (tab === 0) keys.push('avatar')
    edit({ ...saved, ...Object.fromEntries(keys.map(key => [key, defaults[key]])) }, 'Defaults restored in the editor.')
    setRevision(revision + 1)
  }
  function save(event) {
    event.preventDefault()
    if (!dirty) return
    const values = { ...draft }
    for (const key of textFields) {
      values[key] = values[key].trim()
      if (!values[key]) return setError(key + ' is required.')
    }
    if (tab === 0) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.Email)) return setError('Enter a valid email address.')
      if (!/^\+?\d{7,15}$/.test(values.Phone.replace(/[ ()-]/g, ''))) return setError('Enter a phone number with 7–15 digits.')
    }
    if ([3, 4, 5].includes(tab) && !window.confirm('Save these mock preferences? Live platform behaviour will stay unchanged.')) return
    let notice = 'Mock preferences saved.'
    try {
      if (tab !== 0) persistSettings(values)
    } catch {
      notice = 'Browser storage unavailable. Changes saved in memory only.'
    }
    setSaved(values)
    edit(values, notice)
    setRevision(revision + 1)
  }

  return <div className="admin-settings">
    <section className="admin-page-heading">
      <div>
        <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA PREVIEW</span></div>
        <h2>Settings</h2>
        <p>Manage your profile and preview GharKhoj preferences. Only preset options are saved in this browser.</p>
      </div>
    </section>
    <div className="settings-layout">
      <nav className="admin-panel" aria-label="Settings sections">
        {sections.map((section, index) => {
          const Icon = icons[index]
          return <button key={section} aria-current={tab === index ? 'page' : undefined} onClick={() => navigate(index)}>
            <Icon size={16} aria-hidden="true" />{section}
          </button>
        })}
      </nav>
      <section className="admin-panel settings-content">
        <header>
          <h3>{sections[tab]}</h3>
          <p>{descriptions[tab]}</p>
          {dirty && <strong role="status">Unsaved changes</strong>}
        </header>
        {tab === 6 ? <SettingsActivity pageSize={Number(saved['Default pagination size'])} /> : <>
          {tab === 3 && <PasswordPreview key={revision} />}
          <form onSubmit={save} noValidate autoComplete="off">
            {tab === 0 && <div className="settings-avatar">
              <span>{draft.avatar ? <House size={30} /> : draft['First name'].charAt(0) + draft['Last name'].charAt(0)}</span>
              <div>
                <button type="button" className="admin-button admin-button-secondary" onClick={() => change('avatar', !draft.avatar)}>
                  <Camera size={14} />{draft.avatar ? 'Use initials' : 'Change picture'}
                </button>
                <p>Sample avatar only · No upload</p>
              </div>
            </div>}
            {textFields.length > 0 && <div className="settings-grid">
              {textFields.map(key => <label key={key}>{key}
                <input required type={key === 'Email' ? 'email' : key === 'Phone' ? 'tel' : 'text'}
                  maxLength={key === 'Platform description' ? 200 : 80} value={draft[key]} onChange={e => change(key, e.target.value)} />
              </label>)}
              {tab === 0 && <label>Account role<input readOnly value="Platform administrator" /></label>}
            </div>}
            {toggles.map(key => <div className="settings-row" key={key}>
              <span>{key}</span>
              <button type="button" role="switch" aria-label={key} aria-checked={draft[key]} onClick={() => change(key, !draft[key])} />
            </div>)}
            {Object.keys(dropdowns).length > 0 && <div className="settings-grid">
              {Object.entries(dropdowns).map(([key, options]) => <label key={key}>{key}
                <select value={draft[key]} onChange={e => change(key, e.target.value)}>
                  {options.map(option => <option key={option}>{option}</option>)}
                </select>
              </label>)}
            </div>}
            {tab === 3 && <aside>
              <h4>Fictional active session</h4>
              <p>Chrome · macOS · Kathmandu · Started 12 Dec 2026, 09:30</p>
              <h4>Recent logins · sample data</h4>
              <p>12 Dec 2026, 09:30 · Chrome on macOS · Kathmandu</p>
              <p>10 Dec 2026, 15:12 · Safari on iOS · Pokhara</p>
            </aside>}
            {tab === 5 && <aside>
              <h4>AI result disclaimer preview</h4>
              <p>AI observations are informational and do not confirm legal findings. Generated visualisations are illustrative and do not provide verified architectural measurements. Review results with a qualified professional.</p>
            </aside>}
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
            <footer>
              <button type="button" className="admin-button admin-button-secondary" onClick={reset}>Reset defaults</button>
              <button type="button" className="admin-button admin-button-secondary" onClick={() => { edit(saved, 'Edits cancelled.'); setRevision(revision + 1) }}>Cancel</button>
              <button className="admin-button admin-button-primary" disabled={!dirty}>Save changes</button>
            </footer>
          </form>
        </>}
      </section>
    </div>
  </div>
}
