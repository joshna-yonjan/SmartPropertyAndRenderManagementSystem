import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ChevronLeft, ChevronRight, Eye, Search, X } from 'lucide-react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import useAdminMockData from '../context/useAdminMockData.js'
import { categories, priorities, statuses } from '../data/complaintsMockData.js'

const tabs = ['All complaints and reports', 'Tenant complaints', 'Property owner complaints', 'Reported listings', 'Reported accounts']
const roles = { tenant: 'Tenant', owner: 'Property owner' }
const sorts = ['Newest first', 'Oldest first', 'Highest priority', 'Lowest priority']
const filters = [
  ['category', 'All categories', categories], ['role', 'All reporter roles', Object.values(roles)],
  ['priority', 'All priorities', priorities], ['status', 'All statuses', statuses],
  ['sort', 'Sort by', sorts],
]
const stats = [
  ['Total complaints and reports', 'rentals'], ['Open complaints', 'pending', 'Open'],
  ['Under review', 'verifications', 'Under Review'], ['Resolved complaints', 'verified', 'Resolved'],
]
const zone = { timeZone: 'Asia/Kathmandu' }
const dateKey = new Intl.DateTimeFormat('sv-SE', zone).format
const date = new Intl.DateTimeFormat('en-US', { ...zone, dateStyle: 'medium' }).format
const timestamp = new Intl.DateTimeFormat('en-US', { ...zone, dateStyle: 'medium', timeStyle: 'short' }).format
const closed = item => ['Resolved', 'Dismissed'].includes(item.status)
const pageSize = 8

function enrich(item, users, listings) {
  const { source, reporter, kind } = item
  const property = listings.find(p => p.id === source.property.id)
  const other = source[reporter === 'tenant' ? 'owner' : 'tenant']
  const account = users.find(user => user.id === other.id)
  const target = kind === 'listing' ? property.title : account.name
  const group = kind === 'listing' ? 3 : kind === 'account' ? 4 : reporter === 'tenant' ? 1 : 2
  return { ...item, property, account, target, group, name: source[reporter].name, role: roles[reporter] }
}

function Priority({ value }) {
  return <span className={'admin-maintenance-priority admin-maintenance-priority-' + value.toLowerCase()}>
    {value === 'Urgent' && <AlertTriangle size={11} />}{value}
  </span>
}

export default function ComplaintsReportsPage() {
  const { complaints, users, listings } = useAdminMockData()
  const [criteria, setCriteria] = useState({})
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [now] = useState(Date.now)
  function change(key, value) {
    setCriteria({ ...criteria, [key]: value })
    setPage(1)
  }
  const rows = complaints.map(item => enrich(item, users, listings))
  const current = rows.find(row => row.id === selected)
  const query = criteria.search?.trim().toLowerCase()
  const filtered = rows.filter(row => {
    if (criteria.tab && criteria.tab !== row.group) return false
    if (criteria.day && dateKey(row.submitted) !== criteria.day) return false
    if (filters.some(([key]) => key !== 'sort' && criteria[key] && criteria[key] !== row[key])) return false
    return !query || [row.id, row.title, row.name, row.target, row.property.title, row.account.name]
      .some(value => value.toLowerCase().includes(query))
  }).sort((a, b) => {
    const rank = priorities.indexOf(b.priority) - priorities.indexOf(a.priority)
    if (criteria.sort === sorts[1]) return a.submitted - b.submitted
    if (criteria.sort === sorts[2] && rank) return rank
    if (criteria.sort === sorts[3] && rank) return -rank
    return b.submitted - a.submitted
  })
  const pages = Math.ceil(filtered.length / pageSize)
  const active = Math.min(page, pages || 1)
  const offset = (active - 1) * pageSize
  const columns = [
    { key: 'id', label: 'Case ID', render: row => <button className="case-link" onClick={() => setSelected(row.id)}>{row.id}</button> },
    { key: 'title', label: 'Complaint title' },
    { key: 'name', label: 'Submitted by' },
    { key: 'role', label: 'Reporter role' },
    { key: 'target', label: 'Reported user or property' },
    { key: 'category', label: 'Category' },
    { key: 'priority', label: 'Priority', render: row => <Priority value={row.priority} /> },
    { key: 'submitted', label: 'Submitted', render: row => {
      const days = Math.floor((now - row.submitted) / 86400000)
      return <span className="admin-maintenance-date admin-maintenance-date-overdue">
        {date(row.submitted)}{!closed(row) && days >= 7 && <small>{days} days unresolved</small>}
      </span>
    } },
    { key: 'updated', label: 'Last updated', render: row => date(row.history.at(-1).at) },
    { key: 'status', label: 'Status', render: row => <span className="case-status">{row.status}</span> },
    { key: 'actions', label: 'Actions', render: row => <button className="admin-user-action-button"
      aria-label={'View ' + row.id} onClick={() => setSelected(row.id)}><Eye size={16} /></button> },
  ]
  return <div className="admin-cases">
    <section className="admin-page-heading">
      <div>
        <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA PREVIEW</span></div>
        <h2>Complaints and Reports</h2>
        <p>Review allegations, record findings and track outcomes. Reports alone do not change accounts or listings.</p>
      </div>
      <span className="admin-user-preview-label"><span /> Local preview only</span>
    </section>
    <section className="admin-stat-grid" aria-label="Case statistics">
      {stats.map(([label, icon, status]) => <StatCard key={label} stat={{ label, icon, tone: 'teal',
        value: rows.filter(row => !status || row.status === status).length }} />)}
    </section>
    <section className="admin-panel admin-maintenance-directory">
      <nav className="case-tabs" aria-label="Complaint groups">
        {tabs.map((label, i) => <button key={label} aria-pressed={(criteria.tab || 0) === i}
          onClick={() => change('tab', i)}>{label}</button>)}
      </nav>
      <div className="admin-user-filters admin-maintenance-filters">
        <label className="admin-user-search"><Search size={16} />
          <input type="search" aria-label="Search cases" placeholder="Search ID, title, name or property…"
            value={criteria.search || ''} onChange={e => change('search', e.target.value)} />
        </label>
        {filters.map(([key, label, values]) => <label key={key} className="admin-user-filter-select">
          <select aria-label={label} value={criteria[key] || (key === 'sort' ? sorts[0] : '')}
            onChange={e => change(key, e.target.value)}>
            {key !== 'sort' && <option value="">{label}</option>}
            {values.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>)}
      </div>
      <div className="admin-maintenance-date-filters">
        <span>Submitted (NPT)</span>
        <label><input type="date" aria-label="Submission date" value={criteria.day || ''} onChange={e => change('day', e.target.value)} /></label>
        <small>Unresolved cases are highlighted after 7 days.</small>
        <button className="admin-user-clear-button admin-maintenance-clear-button" onClick={() => { setCriteria({}); setPage(1) }}>Reset all</button>
      </div>
      {filtered.length ? <>
        <DataTable columns={columns} rows={filtered.slice(offset, offset + pageSize)} rowKey="id" />
        <div className="admin-user-pagination">
          <span className="admin-user-pagination-summary">Showing {offset + 1}–{Math.min(offset + pageSize, filtered.length)} of {filtered.length} cases</span>
          <nav className="admin-user-pagination-controls" aria-label="Case pages">
            <button disabled={active === 1} aria-label="Previous page" onClick={() => setPage(active - 1)}><ChevronLeft size={16} /></button>
            {Array.from({ length: pages }, (_, i) => <button key={i} aria-current={active === i+1 ? 'page' : undefined} onClick={() => setPage(i+1)}>{i+1}</button>)}
            <button disabled={active === pages} aria-label="Next page" onClick={() => setPage(active + 1)}><ChevronRight size={16} /></button>
          </nav>
        </div>
      </> : <div className="admin-user-empty"><h4>No matching complaints or reports</h4><p>Try another search or reset all filters.</p></div>}
    </section>
    {current && <CaseDetails item={current} close={() => setSelected(null)} />}
  </div>
}

function Dialog({ title, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="admin-user-modal case-dialog" aria-label={title} onCancel={close}>
    <div className="admin-user-modal-heading"><h3>{title}</h3>
      <button className="admin-modal-close" aria-label="Close" onClick={close}><X size={16} /></button>
    </div>
    {children}
  </dialog>
}

const transitions = {
  'Start review': 'Under Review', 'Request information': 'Awaiting Response',
  Escalate: 'Escalated', Resolve: 'Resolved', Dismiss: 'Dismissed', Reopen: 'Open',
}
const noteAction = 'Add investigation note'
const priorityAction = 'Change priority'

function CaseDetails({ item, close }) {
  const { setComplaints, setUsers, setListings } = useAdminMockData()
  const [action, setAction] = useState('')
  const { source, property, account, history, status, kind } = item
  const listing = kind === 'listing'
  const moderation = listing ? 'Unpublish listing' : 'Suspend account'
  const eligible = listing ? property.approvalStatus === 'published' : account.status === 'active'
  const canModerate = kind !== 'complaint' && eligible && !closed(item) && item.investigated && item.documented
  const actions = closed(item) ? ['Reopen'] : [
    status !== 'Under Review' && 'Start review', 'Request information', priorityAction,
    status !== 'Escalated' && 'Escalate', 'Resolve', 'Dismiss',
  ]
  function confirm(note, priority) {
    const next = transitions[action] || status
    if (action === moderation) {
      if (!canModerate || !note) return
      if (listing) {
        setListings(list => list.map(p => p.id === property.id ? { ...p, approvalStatus: 'unpublished' } : p))
      } else {
        setUsers(list => list.map(u => u.id === account.id ? { ...u, status: 'suspended' } : u))
      }
    }
    const event = {
      actor: 'Admin', at: Date.now(), note,
      action: action === priorityAction ? item.priority + ' → ' + priority :
        action === moderation ? action + ' · ' + (listing ? property.id : account.id) :
        action + (next !== status ? ' → ' + next : ''),
    }
    setComplaints(list => list.map(c => c.id !== item.id ? c : {
      ...c, status: next, priority: action === priorityAction ? priority : c.priority,
      investigated: action !== 'Reopen' && (c.investigated || action === 'Start review'),
      documented: action !== 'Reopen' && (c.documented || (c.investigated && action === noteAction)),
      history: [...c.history, event],
    }))
    setAction('')
  }
  return <Dialog title={item.id + ' · ' + item.title} close={close}>
    <p><span className="case-status">{status}</span> <Priority value={item.priority} /> · {item.category}</p>
    <p>{item.name} ({item.role}) reported {item.target} · {timestamp(item.submitted)} NPT</p>
    <h4>Submitted allegation</h4><p>{item.description}</p>
    <div className="case-actions">
      {[...actions, noteAction].filter(Boolean).map(label => <button key={label}
        className="admin-button admin-button-secondary" onClick={() => setAction(label)}>{label}</button>)}
    </div>
    <h4>Fictional evidence · attachment previews</h4>
    <div className="case-preview">
      <img src={property.images[0]} alt="Mock property reference" />
      <div><strong>redacted-excerpt.txt</strong><p>{item.evidence}</p></div>
    </div>
    <h4>Related records</h4>
    {['tenant', 'owner'].map(role => <p key={role}>{roles[role]} · <Link to="/admin/user-management" state={{ userId: source[role].id }}>
      {source[role].name} ({source[role].id})</Link>{source[role].id === account.id && ' · ' + account.status}</p>)}
    <p>Property · <Link to="/admin/property-listings" state={{ listingId: property.id }}>{property.title} ({property.id})</Link> · {property.location} · {property.approvalStatus}</p>
    <p>{source.transactionId ? 'Payment' : source.requestedViewingAt ? 'Viewing' : source.photos ? 'Maintenance' : 'Rental agreement'} · {item.sourceId} · {source.status}
      {source.title && ' · ' + source.title}{source.amountNpr != null && ' · NPR ' + source.amountNpr.toLocaleString()}
      {source.agreementId && ' · Agreement ' + source.agreementId}</p>
    {kind !== 'complaint' && <section>
      <h4>Simulated moderation · {item.target}</h4>
      <p>Start a review and save an investigation note before taking action. Case decisions do not reverse moderation.</p>
      <button disabled={!canModerate} className="admin-button admin-button-secondary" onClick={() => setAction(moderation)}>{moderation}</button>
    </section>}
    <h4>Investigation history · NPT</h4>
    {[...history].reverse().map((event, index) => <article key={history.length-index}>
      <strong>{event.action}</strong> · {event.actor} · {timestamp(event.at)}
      {event.note && <p>{event.note}</p>}
    </article>)}
    {action && <ConfirmAction action={action} item={item} confirm={confirm} close={() => setAction('')} />}
  </Dialog>
}

function ConfirmAction({ action, item, confirm, close }) {
  const [note, setNote] = useState('')
  const [priority, setPriority] = useState(item.priority)
  const changing = action === priorityAction
  const required = !changing && action !== 'Start review'
  const label = action === noteAction ? 'Internal investigation note' : action === 'Request information' ? 'Information requested' : 'Reason or explanation'
  return <Dialog title={action} close={close}>
    <p>{item.id} · {item.target}</p>
    <p>Local simulation only. This action will be recorded in the investigation history. No message will be sent.</p>
    {changing && <label className="admin-user-filter-select">Priority <select value={priority} onChange={e => setPriority(e.target.value)}>
      {priorities.map(value => <option key={value}>{value}</option>)}
    </select></label>}
    {required && <label className="admin-maintenance-reason-field">{label} (required)
      <textarea required value={note} onChange={e => setNote(e.target.value)} />
    </label>}
    <div className="admin-user-modal-footer">
      <button className="admin-button admin-button-secondary" onClick={close}>Cancel</button>
      <button className="admin-button admin-button-primary" disabled={(required && !note.trim()) || (changing && priority === item.priority)}
        onClick={() => confirm(note.trim(), priority)}>Confirm</button>
    </div>
  </Dialog>
}
