import { useState } from 'react'
import { Download, Eye } from 'lucide-react'
import DataTable from '../components/DataTable.jsx'
import useAdminMockData from '../context/useAdminMockData.js'
import { activityRows } from '../data/settingsMockData.js'

const fields = { id: 'Activity ID', admin: 'Admin', action: 'Action', module: 'Module', time: 'Date and time', description: 'Description' }
const initial = { search: '', module: '', action: '', from: '', to: '' }
const display = (row, key) => key === 'time' ? row.time.toLocaleString('en-GB') : row[key]

function download(rows) {
  const lines = [Object.values(fields), ...rows.map(row => Object.keys(fields).map(key => display(row, key)))]
  const csv = lines.map(line => line.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'mock-admin-activity.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export default function SettingsActivity({ pageSize }) {
  const { verificationRequests, complaints } = useAdminMockData()
  const [filters, setFilters] = useState(initial)
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const records = [
    ...activityRows(verificationRequests, 'Verifications'),
    ...activityRows(complaints, 'Complaints and Reports'),
  ].sort((a, b) => b.time - a.time)
  const rows = records.filter(row =>
    (!filters.from || row.day >= filters.from) && (!filters.to || row.day <= filters.to) &&
    (!filters.module || filters.module === row.module) && (!filters.action || filters.action === row.action) &&
    Object.keys(fields).some(key => display(row, key).toLowerCase().includes(filters.search.trim().toLowerCase()))
  )
  function change(next) {
    setFilters(next)
    setPage(1)
  }
  function bind(key) {
    return { value: filters[key], onChange: event => change({ ...filters, [key]: event.target.value }) }
  }
  const columns = Object.entries(fields).map(([key, label]) => ({
    key, label, render: row => <span className="settings-cell">{display(row, key)}</span>,
  }))
  columns.push({ key: 'view', label: 'Details', render: row =>
    <button className="admin-user-action-button" aria-label={'View ' + row.id} onClick={() => setDetail(row)}><Eye size={15} /></button> })
  const pages = Math.ceil(rows.length / pageSize)
  return <>
    <div className="settings-grid">
      <label>Search activity<input type="search" placeholder="Search ID, admin or action" {...bind('search')} /></label>
      {['module', 'action'].map(key => <label key={key}>{fields[key]}
        <select {...bind(key)}>
          <option value="">All {key}s</option>
          {[...new Set(records.map(r => r[key]))].map(value => <option key={value}>{value}</option>)}
        </select>
      </label>)}
      <label>From<input type="date" max={filters.to} {...bind('from')} /></label>
      <label>To<input type="date" min={filters.from} {...bind('to')} /></label>
    </div>
    <div className="settings-row">
      <button className="admin-button admin-button-secondary" onClick={() => change(initial)}>Reset filters</button>
      <button className="admin-button admin-button-primary" disabled={!rows.length} onClick={() => download(rows)}><Download size={14} />Export CSV</button>
    </div>
    {rows.length ? <>
      <DataTable columns={columns} rows={rows.slice((page - 1) * pageSize, page * pageSize)} rowKey="id" />
      <div className="settings-row">
        <button className="admin-button admin-button-secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        {rows.length} records · {page} / {pages}
        <button className="admin-button admin-button-secondary" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </> : <p>No activity matches these filters.</p>}
    {detail && <dialog aria-label="Activity details" ref={node => { if (node && !node.open) node.showModal() }} onClose={() => setDetail(null)}>
      <h3>Activity details</h3>
      {Object.entries(fields).map(([key, label]) => <p key={key}><strong>{label}</strong> · {display(detail, key)}</p>)}
      <button className="admin-button admin-button-primary" onClick={e => e.currentTarget.closest('dialog').close()}>Close</button>
    </dialog>}
  </>
}
