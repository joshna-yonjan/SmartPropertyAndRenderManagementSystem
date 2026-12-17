import {
  AlertTriangle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Flag,
  FileText,
  History,
  List,
  MapPin,
  Search,
  ShieldAlert,
  UserRound,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import { initialMockViewings } from '../data/viewingManagementMockData.js'

const pageSize = 8
const dayInMilliseconds = 24 * 60 * 60 * 1000
const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  rescheduled: 'Rescheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
  'no-show': 'No-show',
  rejected: 'Rejected',
}
const calendarStatuses = new Set(['confirmed', 'rescheduled', 'completed', 'no-show'])
const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getNepalDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${value.year}-${value.month}-${value.day}`
}

function formatNepalDateTime(date) {
  if (!date) return '—'
  const value = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
  return `${value} NPT`
}

function formatNepalTime(date) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
}

function formatMonth(month) {
  return new Date(`${month}-01T12:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'Asia/Kathmandu',
    month: 'long',
    year: 'numeric',
  })
}

function getMonthKey(date) {
  return date ? getNepalDateKey(new Date(date)).slice(0, 7) : ''
}

function getAppointmentDate(appointment) {
  return appointment.appointmentAt || appointment.requestedViewingAt
}

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

function isUpcoming(appointment) {
  return ['confirmed', 'rescheduled'].includes(appointment.status)
    && Boolean(appointment.appointmentAt)
    && new Date(appointment.appointmentAt).getTime() > Date.now()
}

function getCalendarDays(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  const firstOfMonth = Date.UTC(year, monthNumber - 1, 1)
  const startOffset = new Date(firstOfMonth).getUTCDay()
  const dayCount = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  const cellCount = Math.ceil((startOffset + dayCount) / 7) * 7
  const firstCell = new Date(firstOfMonth - startOffset * dayInMilliseconds)

  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(firstCell.getTime() + index * dayInMilliseconds)
    return date.toISOString().slice(0, 10)
  })
}

function shiftMonth(month, amount) {
  const date = new Date(`${month}-01T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() + amount)
  return date.toISOString().slice(0, 7)
}

function ViewingManagementPage() {
  const [appointments, setAppointments] = useState(initialMockViewings)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date-soonest')
  const [view, setView] = useState('table')
  const [page, setPage] = useState(1)
  const [calendarMonth, setCalendarMonth] = useState(() => getNepalDateKey().slice(0, 7))
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null)
  const [flagDialogOpen, setFlagDialogOpen] = useState(false)
  const [flagReason, setFlagReason] = useState('')
  const [adminNote, setAdminNote] = useState('')

  const locations = useMemo(() => (
    [...new Set(appointments.map((appointment) => appointment.property.location))].sort()
  ), [appointments])

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return appointments
      .filter((appointment) => {
        const appointmentDate = getNepalDateKey(new Date(getAppointmentDate(appointment)))
        const matchesSearch = !query
          || appointment.id.toLocaleLowerCase().includes(query)
          || appointment.tenant.name.toLocaleLowerCase().includes(query)
          || appointment.owner.name.toLocaleLowerCase().includes(query)
          || appointment.property.title.toLocaleLowerCase().includes(query)
        const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter
        const matchesLocation = locationFilter === 'all' || appointment.property.location === locationFilter
        const matchesDateFrom = !dateFrom || appointmentDate >= dateFrom
        const matchesDateTo = !dateTo || appointmentDate <= dateTo
        return matchesSearch && matchesStatus && matchesLocation && matchesDateFrom && matchesDateTo
      })
      .sort((first, second) => {
        const firstDate = new Date(getAppointmentDate(first)).getTime()
        const secondDate = new Date(getAppointmentDate(second)).getTime()
        return sortBy === 'date-latest' ? secondDate - firstDate : firstDate - secondDate
      })
  }, [appointments, search, statusFilter, locationFilter, dateFrom, dateTo, sortBy])

  const pageCount = Math.ceil(filteredAppointments.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentAppointments = filteredAppointments.slice((activePage - 1) * pageSize, activePage * pageSize)
  const selectedAppointment = appointments.find((appointment) => appointment.id === selectedAppointmentId)
  const todayKey = getNepalDateKey()
  const upcomingCount = appointments.filter(isUpcoming).length
  const completedCount = appointments.filter((appointment) => appointment.status === 'completed').length
  const cancelledCount = appointments.filter((appointment) => appointment.status === 'cancelled').length
  const stats = [
    { label: 'Total viewing appointments', value: appointments.length.toLocaleString(), caption: 'fictional requests', icon: 'rentals', tone: 'teal' },
    { label: 'Upcoming viewings', value: upcomingCount.toLocaleString(), caption: 'confirmed or rescheduled', icon: 'pending', tone: 'blue' },
    { label: 'Completed viewings', value: completedCount.toLocaleString(), caption: 'mock visit history', icon: 'verified', tone: 'teal' },
    { label: 'Cancelled viewings', value: cancelledCount.toLocaleString(), caption: 'recorded cancellations', icon: 'rejected', tone: 'rose' },
  ]

  const calendarDays = getCalendarDays(calendarMonth)
  const calendarAppointments = filteredAppointments.filter((appointment) => (
    appointment.appointmentAt && calendarStatuses.has(appointment.status)
  ))
  const calendarMonthHasAppointments = calendarAppointments.some((appointment) => (
    getMonthKey(appointment.appointmentAt) === calendarMonth
  ))
  const appointmentsByDate = new Map()
  calendarAppointments.forEach((appointment) => {
    const dateKey = getNepalDateKey(new Date(appointment.appointmentAt))
    const dailyAppointments = appointmentsByDate.get(dateKey) || []
    dailyAppointments.push(appointment)
    appointmentsByDate.set(dateKey, dailyAppointments)
  })

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function clearFilters() {
    updateFilters(() => {
      setSearch('')
      setStatusFilter('all')
      setLocationFilter('all')
      setDateFrom('')
      setDateTo('')
      setSortBy('date-soonest')
    })
  }

  function openAppointment(appointmentId, openFlagDialog = false) {
    setSelectedAppointmentId(appointmentId)
    setFlagDialogOpen(openFlagDialog)
    setFlagReason('')
    setAdminNote('')
  }

  function flagForReview() {
    if (!selectedAppointment || !flagReason.trim() || selectedAppointment.manualReview) return

    const flaggedAt = new Date().toISOString()
    const reason = flagReason.trim()
    const event = {
      id: `${selectedAppointment.id}-review-${Date.now()}`,
      action: 'Flagged for administrative review',
      at: flaggedAt,
      actor: 'GharKhoj Admin (mock)',
      message: reason,
    }

    setAppointments((currentAppointmentsList) => currentAppointmentsList.map((appointment) => (
      appointment.id === selectedAppointment.id
        ? { ...appointment, manualReview: { reason, flaggedAt }, history: [...appointment.history, event] }
        : appointment
    )))
    setFlagDialogOpen(false)
    setFlagReason('')
  }

  function addAdministrativeNote() {
    if (!selectedAppointment || !adminNote.trim()) return

    const note = {
      id: `${selectedAppointment.id}-note-${selectedAppointment.adminNotes.length + 1}`,
      text: adminNote.trim(),
      at: new Date().toISOString(),
      actor: 'GharKhoj Admin (mock)',
    }
    const event = {
      id: note.id,
      action: 'Administrative note added',
      at: note.at,
      actor: note.actor,
      message: note.text,
    }

    setAppointments((currentAppointmentsList) => currentAppointmentsList.map((appointment) => (
      appointment.id === selectedAppointment.id
        ? { ...appointment, adminNotes: [...appointment.adminNotes, note], history: [...appointment.history, event] }
        : appointment
    )))
    setAdminNote('')
  }

  const columns = [
    {
      key: 'id',
      label: 'Viewing request ID',
      render: (appointment) => <span className="admin-viewing-id">{appointment.id}</span>,
    },
    {
      key: 'property',
      label: 'Property',
      render: (appointment) => (
        <span className="admin-viewing-property">
          <img src={appointment.property.images[0]} alt="" loading="lazy" />
          <span>
            <strong>{appointment.property.title}</strong>
            <small>{appointment.property.id}</small>
          </span>
        </span>
      ),
    },
    {
      key: 'location',
      label: 'Property location',
      render: (appointment) => <span className="admin-viewing-location"><MapPin size={11} aria-hidden="true" />{appointment.property.location}</span>,
    },
    {
      key: 'tenant',
      label: 'Tenant',
      render: (appointment) => (
        <span className="admin-viewing-person">
          <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(appointment.tenant.name)}</span>
          {appointment.tenant.name}
        </span>
      ),
    },
    {
      key: 'owner',
      label: 'Property owner',
      render: (appointment) => (
        <span className="admin-viewing-person">
          <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(appointment.owner.name)}</span>
          {appointment.owner.name}
        </span>
      ),
    },
    {
      key: 'requestedViewingAt',
      label: 'Requested viewing date',
      render: (appointment) => <span className="admin-viewing-date">{formatNepalDateTime(appointment.requestedViewingAt)}</span>,
    },
    {
      key: 'appointmentAt',
      label: 'Confirmed appointment',
      render: (appointment) => (
        <span className={`admin-viewing-date ${isUpcoming(appointment) ? 'admin-viewing-date-upcoming' : ''}`}>
          {appointment.appointmentAt ? formatNepalDateTime(appointment.appointmentAt) : <small>Not confirmed</small>}
          {isUpcoming(appointment) && <small><Clock3 size={10} aria-hidden="true" />Upcoming · NPT</small>}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Viewing status',
      render: (appointment) => (
        <span className="admin-viewing-status-stack">
          <span className={`admin-viewing-status admin-viewing-status-${appointment.status}`}>
            <span />{statusLabels[appointment.status]}
          </span>
          {appointment.manualReview && <small className="admin-viewing-review-label"><Flag size={10} aria-hidden="true" />Manual review</small>}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (appointment) => (
        <div className="admin-viewing-actions">
          <button className="admin-user-action-button" type="button" aria-label={`View ${appointment.id} details`} title="View details" onClick={() => openAppointment(appointment.id)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          <button
            className={`admin-user-action-button ${appointment.manualReview ? 'admin-viewing-flagged-action' : 'admin-viewing-flag-action'}`}
            type="button"
            aria-label={appointment.manualReview ? `View manual review flag for ${appointment.id}` : `Flag ${appointment.id} for administrative review`}
            title={appointment.manualReview ? 'View manual review flag' : 'Flag for review'}
            onClick={() => openAppointment(appointment.id, !appointment.manualReview)}
          >
            <Flag size={15} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="admin-viewing-management">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Viewing Management</h2>
          <p>Monitor fictional viewing requests and scheduled property appointments.</p>
        </div>
        <span className="admin-user-preview-label"><span /> Local preview only</span>
      </section>

      <section className="admin-stat-grid" aria-label="Viewing appointment statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-panel admin-viewing-directory">
        <div className="admin-user-directory-heading admin-viewing-directory-heading">
          <div>
            <h3>Viewing appointments</h3>
            <p>Requests are linked to existing fictional tenants, owners, and published properties.</p>
          </div>
          <div className="admin-viewing-directory-actions">
            <span className="admin-user-total">{filteredAppointments.length} {filteredAppointments.length === 1 ? 'appointment' : 'appointments'}</span>
            <div className="admin-viewing-view-toggle" role="group" aria-label="Viewing display mode">
              <button type="button" aria-pressed={view === 'table'} className={view === 'table' ? 'admin-viewing-view-active' : ''} onClick={() => setView('table')}>
                <List size={14} aria-hidden="true" />Table
              </button>
              <button type="button" aria-pressed={view === 'calendar'} className={view === 'calendar' ? 'admin-viewing-view-active' : ''} onClick={() => setView('calendar')}>
                <CalendarDays size={14} aria-hidden="true" />Calendar
              </button>
            </div>
          </div>
        </div>

        <div className="admin-user-filters admin-viewing-filters">
          <label className="admin-user-search">
            <Search size={16} aria-hidden="true" />
            <span className="admin-sr-only">Search by viewing ID, tenant, owner, or property</span>
            <input
              type="search"
              value={search}
              placeholder="Search ID, tenant, owner, property..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by viewing status</span>
            <select value={statusFilter} onChange={(event) => updateFilters(() => setStatusFilter(event.target.value))}>
              <option value="all">All viewing statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by property location</span>
            <select value={locationFilter} onChange={(event) => updateFilters(() => setLocationFilter(event.target.value))}>
              <option value="all">All property locations</option>
              {locations.map((location) => <option value={location} key={location}>{location}</option>)}
            </select>
          </label>
          {view === 'table' && (
            <label className="admin-viewing-sort">
              <CalendarDays size={14} aria-hidden="true" />
              <span className="admin-sr-only">Sort by appointment date</span>
              <select value={sortBy} onChange={(event) => updateFilters(() => setSortBy(event.target.value))}>
                <option value="date-soonest">Appointment: soonest</option>
                <option value="date-latest">Appointment: latest</option>
              </select>
            </label>
          )}
        </div>

        <div className="admin-viewing-date-filters">
          <span><CalendarDays size={13} aria-hidden="true" />Appointment date range</span>
          <label>
            <span className="admin-sr-only">Appointment date from</span>
            <input type="date" value={dateFrom} onChange={(event) => updateFilters(() => setDateFrom(event.target.value))} />
          </label>
          <span className="admin-viewing-date-separator">to</span>
          <label>
            <span className="admin-sr-only">Appointment date to</span>
            <input type="date" value={dateTo} onChange={(event) => updateFilters(() => setDateTo(event.target.value))} />
          </label>
          <small>Dates and times shown in Nepal time (NPT).</small>
          {(search || statusFilter !== 'all' || locationFilter !== 'all' || dateFrom || dateTo) && (
            <button type="button" className="admin-user-clear-button admin-viewing-clear-button" onClick={clearFilters}>Clear filters</button>
          )}
        </div>

        {view === 'table' ? (
          filteredAppointments.length > 0 ? (
            <>
              <DataTable columns={columns} rows={currentAppointments} rowKey="id" />
              <div className="admin-user-pagination">
                <span className="admin-user-pagination-summary">
                  Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredAppointments.length)}</strong> of <strong>{filteredAppointments.length}</strong> appointments
                </span>
                <nav className="admin-user-pagination-controls" aria-label="Viewing appointment pagination">
                  <button type="button" aria-label="Previous page" disabled={activePage === 1} onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 1))}>
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                    <button
                      type="button"
                      key={pageNumber}
                      aria-label={`Page ${pageNumber}`}
                      aria-current={pageNumber === activePage ? 'page' : undefined}
                      className={pageNumber === activePage ? 'admin-user-page-active' : ''}
                      onClick={() => setPage(pageNumber)}
                    >
                      {pageNumber}
                    </button>
                  ))}
                  <button type="button" aria-label="Next page" disabled={activePage === pageCount} onClick={() => setPage((currentPage) => Math.min(currentPage + 1, pageCount))}>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </nav>
              </div>
            </>
          ) : (
            <div className="admin-user-empty">
              <span className="admin-user-empty-icon"><Search size={21} aria-hidden="true" /></span>
              <h4>No viewing appointments found</h4>
              <p>Try a different search or adjust the selected status, location, or date range.</p>
              <button className="admin-user-clear-button" type="button" onClick={clearFilters}>Clear search and filters</button>
            </div>
          )
        ) : (
          <div className="admin-viewing-calendar">
            <div className="admin-viewing-calendar-toolbar">
              <div>
                <h4>{formatMonth(calendarMonth)}</h4>
                <p>Scheduled appointments shown in Nepal local time.</p>
              </div>
              <div className="admin-viewing-calendar-controls">
                <button type="button" aria-label="Previous month" onClick={() => setCalendarMonth((month) => shiftMonth(month, -1))}><ChevronLeft size={17} /></button>
                <button type="button" onClick={() => setCalendarMonth(todayKey.slice(0, 7))}>Today</button>
                <button type="button" aria-label="Next month" onClick={() => setCalendarMonth((month) => shiftMonth(month, 1))}><ChevronRight size={17} /></button>
              </div>
            </div>
            {calendarAppointments.length > 0 ? (
              <div className="admin-viewing-calendar-scroll">
                {!calendarMonthHasAppointments && <p className="admin-viewing-calendar-month-note">No scheduled appointments this month.</p>}
                <div className="admin-viewing-calendar-grid">
                  {weekdayLabels.map((weekday) => <div className="admin-viewing-calendar-weekday" key={weekday}>{weekday}</div>)}
                  {calendarDays.map((dateKey) => {
                    const dailyAppointments = appointmentsByDate.get(dateKey) || []
                    const isCurrentMonth = getMonthKey(`${dateKey}T12:00:00+05:45`) === calendarMonth

                    return (
                      <div className={`admin-viewing-calendar-day ${isCurrentMonth ? '' : 'admin-viewing-calendar-day-other'} ${dateKey === todayKey ? 'admin-viewing-calendar-day-today' : ''}`} key={dateKey}>
                        <span className="admin-viewing-calendar-date">{Number(dateKey.slice(-2))}</span>
                        <div className="admin-viewing-calendar-events">
                          {dailyAppointments.slice(0, 3).map((appointment) => (
                            <button
                              className={`admin-viewing-calendar-event admin-viewing-calendar-event-${appointment.status} ${isUpcoming(appointment) ? 'admin-viewing-calendar-event-upcoming' : ''}`}
                              type="button"
                              key={appointment.id}
                              aria-label={`${appointment.id}, ${formatNepalTime(appointment.appointmentAt)}, ${appointment.property.title}, ${statusLabels[appointment.status]}`}
                              onClick={() => openAppointment(appointment.id)}
                            >
                              <span>{formatNepalTime(appointment.appointmentAt)}</span>
                              <strong>{appointment.property.title}</strong>
                            </button>
                          ))}
                          {dailyAppointments.length > 3 && <small className="admin-viewing-calendar-more">+{dailyAppointments.length - 3} more</small>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="admin-user-empty admin-viewing-calendar-empty">
                <span className="admin-user-empty-icon"><CalendarDays size={21} aria-hidden="true" /></span>
                <h4>No viewing appointments found</h4>
                <p>Adjust your filters to see scheduled appointments on the calendar.</p>
                <button className="admin-user-clear-button" type="button" onClick={clearFilters}>Clear search and filters</button>
              </div>
            )}
            <div className="admin-viewing-calendar-legend">
              {['confirmed', 'rescheduled', 'completed', 'no-show'].map((status) => (
                <span key={status}><i className={`admin-viewing-calendar-dot-${status}`} />{statusLabels[status]}</span>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="admin-overview-footnote">
        <ShieldAlert size={14} aria-hidden="true" />
        Preview data only · Admins can review and flag appointments but cannot confirm bookings for tenants or owners.
      </div>

      {selectedAppointment && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-viewing-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-viewing-detail-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">VIEWING REQUEST · FICTIONAL PREVIEW</span>
                <h3 id="admin-viewing-detail-title">{selectedAppointment.id}</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close viewing details" onClick={() => setSelectedAppointmentId(null)}>
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="admin-viewing-detail-property">
              <img src={selectedAppointment.property.images[0]} alt="" />
              <div>
                <strong>{selectedAppointment.property.title}</strong>
                <span><MapPin size={12} aria-hidden="true" />{selectedAppointment.property.location}</span>
              </div>
              <span className={`admin-viewing-status admin-viewing-status-${selectedAppointment.status}`}>
                <span />{statusLabels[selectedAppointment.status]}
              </span>
            </div>

            <section className="admin-viewing-detail-section">
              <h4><UserRound size={15} aria-hidden="true" /> Appointment parties</h4>
              <div className="admin-viewing-parties">
                <article>
                  <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(selectedAppointment.tenant.name)}</span>
                  <span><strong>{selectedAppointment.tenant.name}</strong><small>Tenant · {selectedAppointment.tenant.email}</small></span>
                </article>
                <article>
                  <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(selectedAppointment.owner.name)}</span>
                  <span><strong>{selectedAppointment.owner.name}</strong><small>Property owner · {selectedAppointment.owner.email}</small></span>
                </article>
              </div>
            </section>

            <section className="admin-viewing-detail-section">
              <h4><CalendarDays size={15} aria-hidden="true" /> Original request and appointment</h4>
              <dl className="admin-viewing-detail-grid">
                <div><dt>Request received</dt><dd>{formatNepalDateTime(selectedAppointment.requestedAt)}</dd></div>
                <div><dt>Requested viewing date</dt><dd>{formatNepalDateTime(selectedAppointment.requestedViewingAt)}</dd></div>
                <div><dt>Confirmed appointment</dt><dd>{selectedAppointment.appointmentAt ? formatNepalDateTime(selectedAppointment.appointmentAt) : 'Not confirmed by the parties'}</dd></div>
                <div><dt>Viewing status</dt><dd>{statusLabels[selectedAppointment.status]}</dd></div>
              </dl>
              <p className="admin-viewing-readonly-note">These fictional appointment details are read-only. Admins do not confirm or book visits on behalf of tenants or property owners.</p>
            </section>

            {selectedAppointment.reschedulingHistory.length > 0 && (
              <section className="admin-viewing-detail-section">
                <h4><History size={15} aria-hidden="true" /> Rescheduling history</h4>
                <ol className="admin-viewing-history">
                  {selectedAppointment.reschedulingHistory.map((entry, index) => (
                    <li key={`${selectedAppointment.id}-reschedule-${index + 1}`}>
                      <span><History size={10} aria-hidden="true" /></span>
                      <div>
                        <strong>Appointment time changed</strong>
                        <small>{entry.changedBy} · {formatNepalDateTime(entry.changedAt)}</small>
                        <p>Previous: {formatNepalDateTime(entry.from)}</p>
                        <p>Updated: {formatNepalDateTime(entry.to)}</p>
                        <p>{entry.reason}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {selectedAppointment.cancellationReason && (
              <div className="admin-viewing-reason-note">
                <AlertTriangle size={14} aria-hidden="true" />
                <span><strong>Cancellation reason</strong>{selectedAppointment.cancellationReason}</span>
              </div>
            )}
            {selectedAppointment.rejectionReason && (
              <div className="admin-viewing-reason-note">
                <AlertTriangle size={14} aria-hidden="true" />
                <span><strong>Request response</strong>{selectedAppointment.rejectionReason}</span>
              </div>
            )}

            {selectedAppointment.manualReview && (
              <div className="admin-viewing-review-notice">
                <Flag size={14} aria-hidden="true" />
                <span><strong>Flagged for administrative review · {formatNepalDateTime(selectedAppointment.manualReview.flaggedAt)}</strong>{selectedAppointment.manualReview.reason}</span>
              </div>
            )}

            <section className="admin-viewing-detail-section">
              <h4><History size={15} aria-hidden="true" /> Appointment activity history</h4>
              <ol className="admin-viewing-history">
                {selectedAppointment.history.map((item) => (
                  <li key={item.id}>
                    <span className={item.action.includes('review') || item.action.includes('Review') ? 'admin-viewing-history-review' : ''}>
                      {item.action.includes('review') || item.action.includes('Review') ? <Flag size={10} aria-hidden="true" /> : <span />}
                    </span>
                    <div>
                      <strong>{item.action}</strong>
                      <small>{item.actor} · {formatNepalDateTime(item.at)}</small>
                      {item.message && <p>{item.message}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="admin-viewing-detail-section admin-viewing-notes-section">
              <h4><FileText size={15} aria-hidden="true" /> Administrative notes <span>{selectedAppointment.adminNotes.length}</span></h4>
              {selectedAppointment.adminNotes.length > 0 && (
                <ul className="admin-viewing-notes">
                  {selectedAppointment.adminNotes.map((note) => (
                    <li key={note.id}>
                      <p>{note.text}</p>
                      <small>{note.actor} · {formatNepalDateTime(note.at)}</small>
                    </li>
                  ))}
                </ul>
              )}
              <label className="admin-viewing-note-field">
                <span className="admin-sr-only">Add an administrative note</span>
                <textarea value={adminNote} maxLength={300} placeholder="Add a mock administrative note..." onChange={(event) => setAdminNote(event.target.value)} />
              </label>
              <button className="admin-button admin-button-secondary admin-viewing-note-button" type="button" disabled={!adminNote.trim()} onClick={addAdministrativeNote}>
                Add note
              </button>
            </section>

            <div className="admin-user-modal-footer admin-viewing-modal-footer">
              <span>Local monitoring only · Status and appointment times are read-only.</span>
              <div>
                {!selectedAppointment.manualReview && (
                  <button className="admin-button admin-viewing-flag-button" type="button" onClick={() => setFlagDialogOpen(true)}>
                    <Flag size={14} aria-hidden="true" />Flag for review
                  </button>
                )}
                <button className="admin-button admin-button-secondary" type="button" onClick={() => setSelectedAppointmentId(null)}>Close</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {selectedAppointment && flagDialogOpen && (
        <div className="admin-modal-backdrop admin-viewing-flag-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-viewing-flag-title">
            <div className="admin-user-confirm-icon admin-viewing-flag-icon"><Flag size={20} aria-hidden="true" /></div>
            <h3 id="admin-viewing-flag-title">Flag appointment for review?</h3>
            <p>{selectedAppointment.id} will be marked for human follow-up in this local preview. The viewing status and schedule will not change.</p>
            <label className="admin-viewing-reason-field">
              <span>Reason for administrative review</span>
              <textarea value={flagReason} maxLength={300} placeholder="Explain what needs review..." onChange={(event) => setFlagReason(event.target.value)} />
            </label>
            <small className="admin-user-confirm-note">Mock action only. No booking, messaging, or notification will be created.</small>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => {
                setFlagDialogOpen(false)
                setFlagReason('')
              }}>Cancel</button>
              <button className="admin-button admin-viewing-flag-confirm" type="button" disabled={!flagReason.trim()} onClick={flagForReview}>
                <Flag size={14} aria-hidden="true" />Flag for review
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default ViewingManagementPage
