import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  FileText,
  Flag,
  History,
  Image as ImageIcon,
  MapPin,
  Search,
  ShieldAlert,
  UserRound,
  Wrench,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import { initialMockMaintenanceRequests } from '../data/maintenanceManagementMockData.js'

const pageSize = 8
const dayInMilliseconds = 24 * 60 * 60 * 1000
const categories = ['Plumbing', 'Electrical', 'Water supply', 'Structural issues', 'Appliances', 'General repairs', 'Pest control', 'Other']
const priorities = ['Low', 'Medium', 'High', 'Urgent']
const statuses = ['Open', 'Acknowledged', 'In Progress', 'Awaiting Tenant Confirmation', 'Resolved', 'Cancelled']
const priorityRank = { Urgent: 0, High: 1, Medium: 2, Low: 3 }

function getNepalDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

function formatNepalDate(date) {
  if (!date) return '—'
  const value = new Date(date.includes('T') ? date : `${date}T12:00:00+05:45`)
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(value)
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

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

function getStatusClass(status) {
  return status.toLocaleLowerCase().replaceAll(' ', '-')
}

function isUnresolved(request) {
  return request.status !== 'Resolved' && request.status !== 'Cancelled'
}

function getUnresolvedDays(request, today = getNepalDateKey()) {
  if (!isUnresolved(request)) return 0
  const submitted = Date.parse(`${getNepalDateKey(new Date(request.submittedAt))}T00:00:00Z`)
  const current = Date.parse(`${today}T00:00:00Z`)
  return Math.max(Math.floor((current - submitted) / dayInMilliseconds), 0)
}

function isLongUnresolved(request) {
  return isUnresolved(request) && getUnresolvedDays(request) >= 7
}

function MaintenanceManagementPage() {
  const [requests, setRequests] = useState(initialMockMaintenanceRequests)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('priority-high')
  const [page, setPage] = useState(1)
  const [selectedRequestId, setSelectedRequestId] = useState(null)
  const [escalationDialogOpen, setEscalationDialogOpen] = useState(false)
  const [escalationReason, setEscalationReason] = useState('')
  const [adminNote, setAdminNote] = useState('')

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return requests
      .filter((request) => {
        const submittedDate = getNepalDateKey(new Date(request.submittedAt))
        const matchesSearch = !query
          || request.id.toLocaleLowerCase().includes(query)
          || request.title.toLocaleLowerCase().includes(query)
          || request.tenant.name.toLocaleLowerCase().includes(query)
          || request.owner.name.toLocaleLowerCase().includes(query)
          || request.property.title.toLocaleLowerCase().includes(query)
        const matchesCategory = categoryFilter === 'all' || request.category === categoryFilter
        const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter
        const matchesStatus = statusFilter === 'all' || request.status === statusFilter
        const matchesFrom = !dateFrom || submittedDate >= dateFrom
        const matchesTo = !dateTo || submittedDate <= dateTo
        return matchesSearch && matchesCategory && matchesPriority && matchesStatus && matchesFrom && matchesTo
      })
      .sort((first, second) => {
        if (sortBy === 'priority-high') return priorityRank[first.priority] - priorityRank[second.priority]
        if (sortBy === 'priority-low') return priorityRank[second.priority] - priorityRank[first.priority]
        const dateDifference = new Date(first.submittedAt).getTime() - new Date(second.submittedAt).getTime()
        return sortBy === 'date-oldest' ? dateDifference : -dateDifference
      })
  }, [requests, search, categoryFilter, priorityFilter, statusFilter, dateFrom, dateTo, sortBy])

  const pageCount = Math.ceil(filteredRequests.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentRequests = filteredRequests.slice((activePage - 1) * pageSize, activePage * pageSize)
  const selectedRequest = requests.find((request) => request.id === selectedRequestId)

  const stats = [
    { label: 'Total maintenance requests', value: requests.length.toLocaleString(), caption: 'fictional requests', icon: 'rentals', tone: 'teal' },
    { label: 'Open requests', value: requests.filter((request) => request.status === 'Open').length.toLocaleString(), caption: 'status: Open', icon: 'pending', tone: 'amber' },
    { label: 'In-progress requests', value: requests.filter((request) => request.status === 'In Progress').length.toLocaleString(), caption: 'owner-arranged repairs', icon: 'paymentPending', tone: 'blue' },
    { label: 'Resolved requests', value: requests.filter((request) => request.status === 'Resolved').length.toLocaleString(), caption: 'tenant-confirmed', icon: 'verified', tone: 'teal' },
  ]

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function clearFilters() {
    updateFilters(() => {
      setSearch('')
      setCategoryFilter('all')
      setPriorityFilter('all')
      setStatusFilter('all')
      setDateFrom('')
      setDateTo('')
      setSortBy('priority-high')
    })
  }

  function openRequest(requestId) {
    setSelectedRequestId(requestId)
    setEscalationDialogOpen(false)
    setEscalationReason('')
    setAdminNote('')
  }

  function flagForReview(requestId) {
    const request = requests.find((item) => item.id === requestId)
    if (!request || !isUnresolved(request) || request.reviewStatus !== 'none') return

    const flaggedAt = new Date().toISOString()
    const event = {
      id: `${requestId}-review-${request.history.length + 1}`,
      action: 'Flagged for administrative review',
      at: flaggedAt,
      actor: 'GharKhoj Admin (mock)',
      message: 'Unresolved maintenance request flagged for follow-up.',
    }

    setRequests((currentRequests) => currentRequests.map((item) => (
      item.id === requestId
        ? { ...item, reviewStatus: 'flagged', reviewFlaggedAt: flaggedAt, history: [...item.history, event] }
        : item
    )))
  }

  function escalateRequest() {
    if (!selectedRequest || !isUnresolved(selectedRequest) || !escalationReason.trim()) return

    const escalatedAt = new Date().toISOString()
    const reason = escalationReason.trim()
    const escalation = {
      id: `${selectedRequest.id}-escalation-${selectedRequest.escalations.length + 1}`,
      reason,
      at: escalatedAt,
      actor: 'GharKhoj Admin (mock)',
    }
    const event = {
      id: escalation.id,
      action: 'Escalated for administrative follow-up',
      at: escalatedAt,
      actor: escalation.actor,
      message: reason,
    }

    setRequests((currentRequests) => currentRequests.map((request) => (
      request.id === selectedRequest.id
        ? {
            ...request,
            reviewStatus: 'escalated',
            escalations: [...request.escalations, escalation],
            history: [...request.history, event],
          }
        : request
    )))
    setEscalationDialogOpen(false)
    setEscalationReason('')
  }

  function addAdministrativeNote() {
    if (!selectedRequest || !adminNote.trim()) return

    const note = {
      id: `${selectedRequest.id}-note-${selectedRequest.adminNotes.length + 1}`,
      text: adminNote.trim(),
      at: new Date().toISOString(),
      actor: 'GharKhoj Admin (mock)',
    }
    const event = {
      id: note.id,
      action: 'Administrative review note added',
      at: note.at,
      actor: note.actor,
      message: note.text,
    }

    setRequests((currentRequests) => currentRequests.map((request) => (
      request.id === selectedRequest.id
        ? { ...request, adminNotes: [...request.adminNotes, note], history: [...request.history, event] }
        : request
    )))
    setAdminNote('')
  }

  const columns = [
    {
      key: 'id',
      label: 'Request ID',
      render: (request) => <span className="admin-maintenance-id">{request.id}</span>,
    },
    {
      key: 'title',
      label: 'Issue',
      render: (request) => (
        <span className="admin-maintenance-issue">
          <strong>{request.title}</strong>
          <small>{request.category}</small>
        </span>
      ),
    },
    {
      key: 'property',
      label: 'Property',
      render: (request) => (
        <span className="admin-maintenance-property">
          <img src={request.property.images[0]} alt="" loading="lazy" />
          <span>
            <strong>{request.property.title}</strong>
            <small>{request.property.id}</small>
          </span>
        </span>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (request) => <span className="admin-maintenance-location"><MapPin size={11} aria-hidden="true" />{request.property.location}</span>,
    },
    {
      key: 'tenant',
      label: 'Tenant',
      render: (request) => (
        <span className="admin-maintenance-person">
          <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(request.tenant.name)}</span>
          {request.tenant.name}
        </span>
      ),
    },
    {
      key: 'owner',
      label: 'Property owner',
      render: (request) => (
        <span className="admin-maintenance-person">
          <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(request.owner.name)}</span>
          {request.owner.name}
        </span>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (request) => <span className="admin-maintenance-category">{request.category}</span>,
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (request) => (
        <span className={`admin-maintenance-priority admin-maintenance-priority-${request.priority.toLocaleLowerCase()}`}>
          {request.priority === 'Urgent' && <AlertTriangle size={11} aria-hidden="true" />}
          {request.priority}
        </span>
      ),
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (request) => <span className="admin-maintenance-date">{formatNepalDate(request.submittedAt)}</span>,
    },
    {
      key: 'updatedAt',
      label: 'Last updated',
      render: (request) => (
        <span className={`admin-maintenance-date ${isLongUnresolved(request) ? 'admin-maintenance-date-overdue' : ''}`}>
          {formatNepalDate(request.updatedAt)}
          {isLongUnresolved(request) && <small><Clock3 size={10} aria-hidden="true" />{getUnresolvedDays(request)} days unresolved</small>}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Request status',
      render: (request) => (
        <span className="admin-maintenance-status-stack">
          <span className={`admin-maintenance-status admin-maintenance-status-${getStatusClass(request.status)}`}>
            <span />{request.status}
          </span>
          {request.reviewStatus !== 'none' && (
            <small className={`admin-maintenance-review-label admin-maintenance-review-${request.reviewStatus}`}>
              <Flag size={10} aria-hidden="true" />{request.reviewStatus === 'escalated' ? 'Escalated' : 'Review flagged'}
            </small>
          )}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (request) => (
        <div className="admin-maintenance-actions">
          <button className="admin-user-action-button" type="button" aria-label={`View ${request.id} details`} title="View details" onClick={() => openRequest(request.id)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          {isUnresolved(request) && request.reviewStatus === 'none' && (
            <button className="admin-user-action-button admin-maintenance-flag-action" type="button" aria-label={`Flag ${request.id} for review`} title="Flag unresolved request for review" onClick={() => flagForReview(request.id)}>
              <Flag size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="admin-maintenance-management">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Maintenance Management</h2>
          <p>Monitor fictional repair requests and follow up on unresolved issues.</p>
        </div>
        <span className="admin-user-preview-label"><span /> Local preview only</span>
      </section>

      <section className="admin-stat-grid" aria-label="Maintenance request statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-panel admin-maintenance-directory">
        <div className="admin-user-directory-heading admin-maintenance-directory-heading">
          <div>
            <h3>Maintenance requests</h3>
            <p>Requests are linked to fictional tenants, property owners, properties, and agreements.</p>
          </div>
          <span className="admin-user-total">{filteredRequests.length} {filteredRequests.length === 1 ? 'request' : 'requests'}</span>
        </div>

        <div className="admin-user-filters admin-maintenance-filters">
          <label className="admin-user-search">
            <Search size={16} aria-hidden="true" />
            <span className="admin-sr-only">Search maintenance requests by ID, issue, tenant, owner, or property</span>
            <input
              type="search"
              value={search}
              placeholder="Search ID, issue, tenant, owner, property..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by maintenance category</span>
            <select value={categoryFilter} onChange={(event) => updateFilters(() => setCategoryFilter(event.target.value))}>
              <option value="all">All categories</option>
              {categories.map((category) => <option value={category} key={category}>{category}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by priority level</span>
            <select value={priorityFilter} onChange={(event) => updateFilters(() => setPriorityFilter(event.target.value))}>
              <option value="all">All priorities</option>
              {priorities.map((priority) => <option value={priority} key={priority}>{priority}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by maintenance status</span>
            <select value={statusFilter} onChange={(event) => updateFilters(() => setStatusFilter(event.target.value))}>
              <option value="all">All statuses</option>
              {statuses.map((status) => <option value={status} key={status}>{status}</option>)}
            </select>
          </label>
          <label className="admin-maintenance-sort">
            <Wrench size={14} aria-hidden="true" />
            <span className="admin-sr-only">Sort maintenance requests</span>
            <select value={sortBy} onChange={(event) => updateFilters(() => setSortBy(event.target.value))}>
              <option value="priority-high">Priority: urgent first</option>
              <option value="priority-low">Priority: low first</option>
              <option value="date-newest">Submission: newest first</option>
              <option value="date-oldest">Submission: oldest first</option>
            </select>
          </label>
        </div>

        <div className="admin-maintenance-date-filters">
          <span><CalendarDays size={13} aria-hidden="true" />Submission date range</span>
          <label>
            <span className="admin-sr-only">Submitted from</span>
            <input type="date" value={dateFrom} onChange={(event) => updateFilters(() => setDateFrom(event.target.value))} />
          </label>
          <span className="admin-maintenance-date-separator">to</span>
          <label>
            <span className="admin-sr-only">Submitted to</span>
            <input type="date" value={dateTo} onChange={(event) => updateFilters(() => setDateTo(event.target.value))} />
          </label>
          <small>Dates shown in Nepal time (NPT).</small>
          {(search || categoryFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all' || dateFrom || dateTo) && (
            <button type="button" className="admin-user-clear-button admin-maintenance-clear-button" onClick={clearFilters}>Clear filters</button>
          )}
        </div>

        {filteredRequests.length > 0 ? (
          <>
            <DataTable columns={columns} rows={currentRequests} rowKey="id" />
            <div className="admin-user-pagination">
              <span className="admin-user-pagination-summary">
                Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredRequests.length)}</strong> of <strong>{filteredRequests.length}</strong> requests
              </span>
              <nav className="admin-user-pagination-controls" aria-label="Maintenance request pagination">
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
            <h4>No maintenance requests found</h4>
            <p>Try a different search or adjust the selected category, priority, status, or date range.</p>
            <button className="admin-user-clear-button" type="button" onClick={clearFilters}>Clear search and filters</button>
          </div>
        )}
      </section>

      <div className="admin-overview-footnote">
        <ShieldAlert size={14} aria-hidden="true" />
        Preview data only · Owners arrange repairs and tenants confirm resolution; admins monitor and escalate only.
      </div>

      {selectedRequest && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-maintenance-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-maintenance-detail-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">MAINTENANCE REQUEST · FICTIONAL PREVIEW</span>
                <h3 id="admin-maintenance-detail-title">{selectedRequest.id}</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close maintenance request details" onClick={() => setSelectedRequestId(null)}>
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="admin-maintenance-detail-summary">
              <div>
                <strong>{selectedRequest.title}</strong>
                <span>{selectedRequest.category} · Submitted {formatNepalDate(selectedRequest.submittedAt)}</span>
              </div>
              <div className="admin-maintenance-summary-badges">
                <span className={`admin-maintenance-priority admin-maintenance-priority-${selectedRequest.priority.toLocaleLowerCase()}`}>
                  {selectedRequest.priority === 'Urgent' && <AlertTriangle size={11} aria-hidden="true" />}{selectedRequest.priority}
                </span>
                <span className={`admin-maintenance-status admin-maintenance-status-${getStatusClass(selectedRequest.status)}`}>
                  <span />{selectedRequest.status}
                </span>
              </div>
            </div>

            {isUnresolved(selectedRequest) && (
              <div className={`admin-maintenance-attention ${selectedRequest.priority === 'Urgent' ? 'admin-maintenance-attention-urgent' : ''}`}>
                <AlertTriangle size={14} aria-hidden="true" />
                <span>
                  <strong>{selectedRequest.priority === 'Urgent' ? 'Urgent maintenance request' : `${getUnresolvedDays(selectedRequest)} days unresolved`}</strong>
                  {isLongUnresolved(selectedRequest)
                    ? 'This request has remained unresolved for at least seven days. Follow up with the owner as appropriate.'
                    : selectedRequest.priority === 'Urgent'
                      ? 'The owner is responsible for arranging the repair; this preview does not dispatch a service provider.'
                      : 'Maintenance status remains controlled by the tenant and property owner.'}
                </span>
              </div>
            )}

            <section className="admin-maintenance-detail-section">
              <h4><FileText size={15} aria-hidden="true" /> Issue description</h4>
              <p className="admin-maintenance-description">{selectedRequest.description}</p>
              <div className="admin-maintenance-photo-grid">
                {selectedRequest.photos.map((photo) => (
                  <figure key={photo.label}>
                    <img src={photo.image} alt={photo.label} />
                    <figcaption><ImageIcon size={11} aria-hidden="true" />{photo.label} · fictional preview</figcaption>
                  </figure>
                ))}
              </div>
              <p className="admin-maintenance-private-note">Illustrations are mock placeholders, not actual tenant uploads. No real files are stored or uploaded.</p>
            </section>

            <section className="admin-maintenance-detail-section">
              <h4><UserRound size={15} aria-hidden="true" /> Tenant and property owner</h4>
              <div className="admin-maintenance-parties">
                <article>
                  <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(selectedRequest.tenant.name)}</span>
                  <span><strong>{selectedRequest.tenant.name}</strong><small>Tenant · {selectedRequest.tenant.email}</small></span>
                </article>
                <article>
                  <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(selectedRequest.owner.name)}</span>
                  <span><strong>{selectedRequest.owner.name}</strong><small>Property owner · {selectedRequest.owner.email}</small></span>
                </article>
              </div>
              <div className="admin-maintenance-property-detail">
                <img src={selectedRequest.property.images[0]} alt="" />
                <span>
                  <strong>{selectedRequest.property.title}</strong>
                  <small><MapPin size={11} aria-hidden="true" />{selectedRequest.property.location}</small>
                  <small>Rental agreement · {selectedRequest.agreement.id}</small>
                </span>
              </div>
            </section>

            <section className="admin-maintenance-detail-section">
              <h4><History size={15} aria-hidden="true" /> Maintenance progress timeline</h4>
              <ol className="admin-maintenance-history">
                {[...selectedRequest.history].sort((first, second) => first.at.localeCompare(second.at)).map((item) => (
                  <li key={item.id}>
                    <span className={item.action.includes('review') || item.action.includes('Escalated') ? 'admin-maintenance-history-review' : ''}>
                      {item.action.includes('review') || item.action.includes('Escalated') ? <Flag size={10} aria-hidden="true" /> : <span />}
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

            {(selectedRequest.resolution || selectedRequest.cancellationReason) && (
              <section className="admin-maintenance-detail-section">
                <h4><Check size={15} aria-hidden="true" /> Resolution information</h4>
                {selectedRequest.resolution && (
                  <>
                    <div className="admin-maintenance-resolution">
                      <strong>{selectedRequest.status === 'Resolved' ? 'Tenant-confirmed resolution' : 'Owner-reported repair · confirmation pending'}</strong>
                      <p>{selectedRequest.resolution.summary}</p>
                    </div>
                    <dl className="admin-maintenance-detail-grid">
                      <div><dt>Repair reported</dt><dd>{formatNepalDateTime(selectedRequest.resolution.resolvedAt)}</dd></div>
                      <div><dt>Tenant confirmation</dt><dd>{selectedRequest.resolution.tenantConfirmation === 'confirmed' ? 'Confirmed' : 'Awaiting confirmation'}</dd></div>
                    </dl>
                    {selectedRequest.status !== 'Resolved' && <p className="admin-maintenance-private-note">An owner-reported repair is not considered resolved until the tenant confirms it. Admins cannot mark repairs complete.</p>}
                  </>
                )}
                {selectedRequest.cancellationReason && (
                  <div className="admin-maintenance-cancellation"><strong>Cancellation reason</strong><p>{selectedRequest.cancellationReason}</p></div>
                )}
              </section>
            )}

            <section className="admin-maintenance-detail-section">
              <h4><ShieldAlert size={15} aria-hidden="true" /> Administrative review</h4>
              <dl className="admin-maintenance-detail-grid">
                <div><dt>Maintenance status</dt><dd>{selectedRequest.status}</dd></div>
                <div><dt>Review status</dt><dd>{selectedRequest.reviewStatus === 'none' ? 'Not flagged' : selectedRequest.reviewStatus === 'escalated' ? 'Escalated' : 'Flagged for review'}</dd></div>
                {selectedRequest.reviewFlaggedAt && <div><dt>Flagged at</dt><dd>{formatNepalDateTime(selectedRequest.reviewFlaggedAt)}</dd></div>}
              </dl>
              {selectedRequest.escalations.length > 0 && (
                <div className="admin-maintenance-escalations">
                  <strong>Escalation history</strong>
                  {selectedRequest.escalations.map((escalation) => (
                    <article key={escalation.id}>
                      <p>{escalation.reason}</p>
                      <small>{escalation.actor} · {formatNepalDateTime(escalation.at)}</small>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="admin-maintenance-detail-section admin-maintenance-notes-section">
              <h4><FileText size={15} aria-hidden="true" /> Administrative notes <span>{selectedRequest.adminNotes.length}</span></h4>
              {selectedRequest.adminNotes.length > 0 && (
                <ul className="admin-maintenance-notes">
                  {selectedRequest.adminNotes.map((note) => (
                    <li key={note.id}>
                      <p>{note.text}</p>
                      <small>{note.actor} · {formatNepalDateTime(note.at)}</small>
                    </li>
                  ))}
                </ul>
              )}
              <label className="admin-maintenance-note-field">
                <span className="admin-sr-only">Add an administrative note</span>
                <textarea value={adminNote} maxLength={300} placeholder="Add a mock administrative review note..." onChange={(event) => setAdminNote(event.target.value)} />
              </label>
              <button className="admin-button admin-button-secondary admin-maintenance-note-button" type="button" disabled={!adminNote.trim()} onClick={addAdministrativeNote}>
                Add note
              </button>
            </section>

            <div className="admin-user-modal-footer admin-maintenance-modal-footer">
              <span>Local monitoring only · Repair status and tenant confirmation are read-only.</span>
              <div>
                {isUnresolved(selectedRequest) && selectedRequest.reviewStatus === 'none' && (
                  <button className="admin-button admin-maintenance-flag-button" type="button" onClick={() => flagForReview(selectedRequest.id)}>
                    <Flag size={14} aria-hidden="true" />Flag for review
                  </button>
                )}
                {isUnresolved(selectedRequest) && (
                  <button className="admin-button admin-maintenance-escalate-button" type="button" onClick={() => {
                    setEscalationReason('')
                    setEscalationDialogOpen(true)
                  }}>
                    <AlertTriangle size={14} aria-hidden="true" />Escalate
                  </button>
                )}
                <button className="admin-button admin-button-secondary" type="button" onClick={() => setSelectedRequestId(null)}>Close</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {selectedRequest && escalationDialogOpen && (
        <div className="admin-modal-backdrop admin-maintenance-escalation-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-maintenance-escalation-title">
            <div className="admin-user-confirm-icon admin-maintenance-escalation-icon"><AlertTriangle size={20} aria-hidden="true" /></div>
            <h3 id="admin-maintenance-escalation-title">Escalate maintenance request?</h3>
            <p>{selectedRequest.id} will be marked for administrative follow-up. Its maintenance status will not change.</p>
            <label className="admin-maintenance-reason-field">
              <span>Escalation reason <b>Required</b></span>
              <textarea value={escalationReason} maxLength={300} placeholder="Explain why this request needs escalation..." onChange={(event) => setEscalationReason(event.target.value)} />
            </label>
            <small className="admin-user-confirm-note">Mock action only. Owners remain responsible for repairs, and tenants confirm resolution.</small>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => {
                setEscalationDialogOpen(false)
                setEscalationReason('')
              }}>Cancel</button>
              <button className="admin-button admin-maintenance-escalation-confirm" type="button" disabled={!escalationReason.trim()} onClick={escalateRequest}>
                <AlertTriangle size={14} aria-hidden="true" />Escalate request
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default MaintenanceManagementPage
