import { useRef, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download, Eye, X } from 'lucide-react'
import StatCard from '../components/StatCard.jsx'
import DataTable from '../components/DataTable.jsx'
import useAdminMockData from '../context/useAdminMockData.js'
import { scanner, visual, statuses, reviews } from '../data/aiMockData.js'

const tabs = ['All AI Activity', scanner, visual, 'Failed Requests', reviews[1]]
const sorts = ['Newest first', 'Oldest first', 'Longest duration', 'Shortest duration']
const colors = ['#146C60', '#182C31', '#6C7C80', '#E4E9E9']
const duration = row => row.seconds ? row.seconds + 's' : '—'
const timestamp = at => new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'medium' })

function Analytics({ rows }) {
  const breakdown = statuses.map((name, i) => ({
    name, fill: colors[i], value: rows.filter(row => row.status === name).length,
  }))
  const finished = rows.filter(row => row.seconds)
  const completed = finished.filter(row => row.status === 'Completed')
  const stats = [
    ['Total AI requests', rows.length, 'pending'],
    ['Documents scanned', completed.filter(row => row.feature === scanner).length, 'rentals'],
    ['Visualisations generated', completed.filter(row => row.feature === visual).length, 'listings'],
    ['Processing success rate', finished.length ? (100 * completed.length / finished.length).toFixed(1) + '%' : '—', 'verified'],
  ]
  const months = {}
  const keys = rows.map(row => row.at.slice(0, 7)).sort()
  if (keys.length) {
    for (const date = new Date(keys[0] + '-01T00:00Z'); date.toISOString().slice(0, 7) <= keys.at(-1); date.setUTCMonth(date.getUTCMonth() + 1)) {
      months[date.toISOString().slice(0, 7)] = {
        month: date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
        Scans: 0, Visualisations: 0,
      }
    }
    rows.forEach(row => months[row.at.slice(0, 7)][row.feature === scanner ? 'Scans' : 'Visualisations']++)
  }
  return <>
    <section className="admin-stat-grid">
      {stats.map(([label, value, icon]) => <StatCard key={label} stat={{ label, value, icon, tone: 'teal' }} />)}
    </section>
    <section className="ai-charts">
      <article className="admin-panel">
        <h3>Monthly AI usage</h3>
        {rows.length ? <ResponsiveContainer width="100%" height={210}>
          <LineChart data={Object.values(months)} margin={{ right: 16, top: 14 }}>
            <CartesianGrid vertical={false} stroke="#E4E9E9" />
            <XAxis dataKey="month" minTickGap={20} axisLine={false} tickLine={false} />
            <YAxis width={24} allowDecimals={false} axisLine={false} tickLine={false} />
            <Tooltip /><Legend />
            {['Scans', 'Visualisations'].map((key, i) => <Line key={key} dataKey={key} stroke={colors[i]} strokeWidth={2} dot={{ r: 2 }} />)}
          </LineChart>
        </ResponsiveContainer> : <p>No activity in this range.</p>}
      </article>
      <article className="admin-panel">
        <h3>Processing status</h3>
        <div className="ai-ring">
          <PieChart width={130} height={138}>
            <Pie data={breakdown} dataKey="value" innerRadius={40} outerRadius={58} />
            <Tooltip />
          </PieChart>
          <div>{breakdown.map(item => <p key={item.name}><i style={{ background: item.fill }} />{item.name} <b>{item.value}</b></p>)}</div>
        </div>
        <div className="ai-metrics">
          <span>Avg. duration<b>{finished.length ? (finished.reduce((sum, r) => sum + r.seconds, 0) / finished.length).toFixed(1) + 's' : '—'}</b></span>
          <span>Failed<b>{breakdown[1].value}</b></span>
          <span>Needs review<b>{rows.filter(r => r.review === reviews[1]).length}</b></span>
        </div>
      </article>
    </section>
  </>
}

function Results({ row }) {
  const done = row.status === 'Completed'
  if (row.agreementId) return <>
    <h3>{row.type}</h3>
    <p>{row.summary}</p>
    {done && <>
      {row.observations.map(o => <p key={o.clause}><strong>{o.clause} · {o.status.replaceAll('-', ' ')}</strong> — {o.result}</p>)}
      <p><strong>Potential concern · Termination</strong> — Early exit fees may apply even after notice. Check the wording.</p>
    </>}
    <aside>AI-generated observations are informational and are not confirmed legal findings.</aside>
  </>
  return <>
    <h3>{row.type}</h3>
    <div className="ai-images">
      <figure><img src={row.image} alt="Sample property" />Fictional input</figure>
      <figure>{done ? <svg viewBox="0 0 160 100" fill="#E7F2EF" stroke="#146C60" strokeWidth="2">
        {row.type.startsWith('2D') ? <>
          <rect x="20" y="10" width="120" height="80" />
          <path d="M90 10v35m0 15v30m0-40h24m12 0h14M20 52h26m15 0h29" />
        </> : <path d="M20 40L80 12l60 28v34L80 96 20 74zM20 40l60 25 60-25M80 65v31M50 26l60 26M110 26L50 52M34 80V59l16 7v20" />}
      </svg> : <span>No output available</span>}Generated output · mock</figure>
    </div>
    <aside>Generated visualisations are illustrative and are not verified architectural measurements.</aside>
  </>
}

function RequestDialog({ row, close, update }) {
  const dialog = useRef(null)
  const [note, setNote] = useState('')
  const reason = note.trim()
  function record(text, patch = {}) {
    update({ ...row, ...patch, history: [...row.history, { at: new Date(), text }] })
    setNote('')
  }
  function retry() {
    record('Simulated retry · Processing → Completed · 12s', {
      status: 'Completed', seconds: 12, error: '',
      summary: 'Simulated retry found monthly rent language. Deposit and notice details need confirmation.',
      observations: [
        { clause: 'Security deposit', status: 'review', result: 'Return deadline unclear.' },
        { clause: 'Rent payments', status: 'detected', result: 'Monthly payments appear due on the first.' },
        { clause: 'Maintenance responsibilities', status: 'review', result: 'Repair costs may fall entirely on the tenant.' },
        { clause: 'Notice period', status: 'potentially-missing', result: 'No clear notice period found.' },
      ],
    })
  }
  return <dialog className="ai-dialog" aria-label="AI request details" ref={node => {
    dialog.current = node
    if (node && !node.open) node.showModal()
  }} onClose={close}>
    <button className="admin-button admin-button-secondary" style={{ float: 'right' }} aria-label="Close" onClick={() => dialog.current.close()}><X size={16} /></button>
    <h3>{row.id} · {row.feature}</h3>
    <p>{row.name} · {row.role} · {timestamp(row.at)}</p>
    <p>{row.agreementId} {row.propertyId} · {row.title}</p>
    <aside>Processing · {row.status} · {duration(row)} &nbsp; | &nbsp; Human review · {row.review}</aside>
    {row.error && <p><strong>Failed · {row.error}</strong> <button className="admin-button admin-button-primary" onClick={retry}>Simulate retry</button></p>}
    <Results row={row} />
    <h3>Manual review</h3>
    <textarea aria-label="Review note or required flag reason" placeholder="Review note or reason (required to flag)" value={note} onChange={e => setNote(e.target.value)} />
    <div className="ai-controls">
      <button className="admin-button admin-button-secondary" disabled={!reason} onClick={() => record('Admin note · ' + reason)}>Add note</button>
      {row.review === reviews[1] ?
        <button className="admin-button admin-button-primary" onClick={() => record('Review completed ' + reason, { review: reviews[2] })}>Complete review</button> :
        <button className="admin-button admin-button-primary" disabled={!reason} onClick={() => record('Flagged · ' + reason, { review: reviews[1] })}>Flag for review</button>}
    </div>
    <h3>Processing and review history</h3>
    {row.history.map((event, i) => <p key={i}>{timestamp(event.at)} · {event.text}</p>)}
  </dialog>
}

function exportRows(rows) {
  const records = [
    ['Mock AI request', 'Feature', 'User', 'Role', 'Property ID', 'Title', 'Agreement', 'Requested', 'Seconds', 'Processing', 'Review', 'Error'],
    ...rows.map(r => [r.id, r.feature, r.name, r.role, r.propertyId, r.title, r.agreementId, r.at, r.seconds, r.status, r.review, r.error]),
  ]
  const csv = records.map(fields => fields.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'mock-ai-activity.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

const defaults = { from: '', to: '', search: '', feature: '', status: '', review: '', sort: sorts[0], tab: tabs[0] }

export default function AiMonitoringPage() {
  const { aiRequests, setAiRequests } = useAdminMockData()
  const [filters, setFilters] = useState(defaults)
  const [page, setPage] = useState(1)
  const [selected, select] = useState(null)
  const active = aiRequests.find(row => row.id === selected)
  function change(patch) {
    setFilters({ ...filters, ...patch })
    setPage(1)
  }
  function field(key) {
    return { value: filters[key], onChange: e => change({ [key]: e.target.value }) }
  }
  const { from, to, tab, sort, search } = filters
  const range = aiRequests.filter(r => (!from || r.at >= from) && (!to || r.at.slice(0, 10) <= to))
  const rows = range.filter(r =>
    (tab === tabs[0] || tab === r.feature || (tab === tabs[3] && r.status === 'Failed') || (tab === tabs[4] && r.review === tab)) &&
    ['feature', 'status', 'review'].every(key => !filters[key] || filters[key] === r[key]) &&
    [r.id, r.name, r.userId, r.title, r.propertyId, r.agreementId].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  ).sort((a, b) => {
    if (sort === sorts[0]) return b.at.localeCompare(a.at)
    if (sort === sorts[1]) return a.at.localeCompare(b.at)
    if (!a.seconds || !b.seconds) return Number(!a.seconds) - Number(!b.seconds)
    return sort === sorts[2] ? b.seconds - a.seconds : a.seconds - b.seconds
  })
  const pages = Math.ceil(rows.length / 8)
  const current = Math.min(page, pages)
  const columns = [
    { key: 'id', label: 'Request ID', render: r => <strong>{r.id}</strong> },
    { key: 'feature', label: 'AI feature', render: r => r.agreementId ? 'Document scan' : r.type },
    { key: 'name', label: 'Requested by / role', render: r => <>{r.name}<small>{r.role}</small></> },
    { key: 'propertyId', label: 'Property / agreement', render: r => <>{r.agreementId || r.propertyId}<small title={r.title}>{r.title}</small></> },
    { key: 'at', label: 'Requested', render: r => <>{r.at.slice(0, 10)}<small>{r.at.slice(11, 16)}</small></> },
    { key: 'seconds', label: 'Duration', render: duration },
    { key: 'status', label: 'Processing', render: r => <span className={'ai-state ' + r.status}>{r.status}</span> },
    { key: 'review', label: 'Admin review' },
    { key: 'actions', label: 'Actions', render: r => <button className="admin-user-action-button" aria-label={'View ' + r.id} onClick={() => select(r.id)}><Eye size={15} /></button> },
  ]
  return <div className="ai-page">
    <section className="admin-page-heading">
      <div>
        <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA PREVIEW</span></div>
        <h2>AI Monitoring</h2>
        <p>All activity and timings are simulated. Success rate and average duration use completed and failed requests only.</p>
      </div>
      <div className="ai-controls">
        <label>From <input type="date" max={to} {...field('from')} /></label>
        <label>To <input type="date" min={from} {...field('to')} /></label>
      </div>
    </section>
    <Analytics rows={range} />
    <section className="admin-panel">
      <div className="ai-bar">
        <h3>AI activity · {rows.length}</h3>
        <button className="admin-button admin-button-secondary" disabled={!rows.length} onClick={() => exportRows(rows)}><Download size={14} />Export CSV</button>
      </div>
      <div className="ai-tabs">{tabs.map(t => <button key={t} aria-pressed={tab === t} onClick={() => change({ tab: t, feature: '', status: '', review: '' })}>{t}</button>)}</div>
      <div className="ai-controls ai-filters">
        <input type="search" aria-label="Search AI activity" placeholder="Search ID, user, property or agreement" {...field('search')} />
        {[
          ['feature', 'All features', [scanner, visual]],
          ['status', 'All processing statuses', statuses],
          ['review', 'All review statuses', reviews],
          ['sort', 'Sort requests', sorts],
        ].map(([key, label, options]) => <select key={key} aria-label={label} {...field(key)}>
          {key !== 'sort' && <option value="">{label}</option>}
          {options.map(o => <option key={o}>{o}</option>)}
        </select>)}
        <button className="admin-button admin-button-secondary" onClick={() => change(defaults)}>Reset</button>
      </div>
      {rows.length ? <>
        <DataTable columns={columns} rows={rows.slice((current - 1) * 8, current * 8)} rowKey="id" />
        <div className="ai-bar">
          <button className="admin-button admin-button-secondary" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
          Page {current} of {pages}
          <button className="admin-button admin-button-secondary" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </> : <p className="ai-bar">No matching AI requests. Try another search or reset the filters.</p>}
    </section>
    {active && <RequestDialog row={active} close={() => select(null)} update={next => setAiRequests(list => list.map(r => r.id === next.id ? next : r))} />}
  </div>
}
