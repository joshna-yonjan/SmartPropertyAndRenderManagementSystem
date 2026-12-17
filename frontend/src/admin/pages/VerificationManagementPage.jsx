import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock3,
  Eye,
  FileCheck2,
  FileText,
  History,
  MapPin,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import useAdminMockData from '../context/useAdminMockData.js'

const pageSize = 7

const categoryLabels = {
  identity: 'Owner identity',
  ownership: 'Property ownership',
}

const statusLabels = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
}

function getStatusLabel(request) {
  if (request.status === 'pending' && request.additionalDocumentsMessage) return 'Documents requested'
  return statusLabels[request.status]
}

function getStatusClass(request) {
  if (request.status === 'pending' && request.additionalDocumentsMessage) return 'documents-requested'
  return request.status
}

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatRent(amount) {
  return `NPR ${amount.toLocaleString('en-IN')} / mo`
}

function isWithinDays(date, days) {
  const submittedAt = new Date(`${date}T00:00:00`)
  const today = new Date()
  const cutoff = new Date(today)
  cutoff.setDate(today.getDate() - days)
  return submittedAt >= cutoff && submittedAt <= today
}

function VerificationManagementPage() {
  const { verificationRequests, reviewVerificationRequest } = useAdminMockData()
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)
  const [selectedRequestId, setSelectedRequestId] = useState(null)
  const [actionDialog, setActionDialog] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return verificationRequests
      .filter((request) => {
        const matchesSearch = !query
          || request.applicant.name.toLocaleLowerCase().includes(query)
          || request.id.toLocaleLowerCase().includes(query)
          || request.property?.title.toLocaleLowerCase().includes(query)
        const matchesCategory = category === 'all' || request.category === category
        const matchesType = typeFilter === 'all' || request.category === typeFilter
        const matchesStatus = statusFilter === 'all'
          || (statusFilter === 'documents-requested'
            ? request.status === 'pending' && Boolean(request.additionalDocumentsMessage)
            : request.status === statusFilter)
        const matchesDate = dateFilter === 'all'
          ? true
          : dateFilter === 'year'
            ? request.submittedAt.startsWith(String(new Date().getFullYear()))
            : isWithinDays(request.submittedAt, Number(dateFilter))
        return matchesSearch && matchesCategory && matchesType && matchesStatus && matchesDate
      })
      .sort((first, second) => sortBy === 'newest'
        ? second.submittedAt.localeCompare(first.submittedAt)
        : first.submittedAt.localeCompare(second.submittedAt))
  }, [verificationRequests, search, category, typeFilter, statusFilter, dateFilter, sortBy])

  const pageCount = Math.ceil(filteredRequests.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentRequests = filteredRequests.slice((activePage - 1) * pageSize, activePage * pageSize)
  const selectedRequest = verificationRequests.find((request) => request.id === selectedRequestId)
  const approvedCount = verificationRequests.filter((request) => request.status === 'approved').length
  const pendingCount = verificationRequests.filter((request) => request.status === 'pending').length
  const rejectedCount = verificationRequests.filter((request) => request.status === 'rejected').length

  const stats = [
    { label: 'Total verification requests', value: verificationRequests.length.toLocaleString(), caption: 'fictional requests', icon: 'verifications', tone: 'teal' },
    { label: 'Pending requests', value: pendingCount.toLocaleString(), caption: 'awaiting review', icon: 'pending', tone: 'amber' },
    { label: 'Approved requests', value: approvedCount.toLocaleString(), caption: 'review complete', icon: 'verified', tone: 'blue' },
    { label: 'Rejected requests', value: rejectedCount.toLocaleString(), caption: 'review required', icon: 'rejected', tone: 'rose' },
  ]

  const categories = [
    { id: 'all', label: 'All requests', count: verificationRequests.length },
    { id: 'identity', label: 'Owner identity verification', count: verificationRequests.filter((request) => request.category === 'identity').length },
    { id: 'ownership', label: 'Property ownership verification', count: verificationRequests.filter((request) => request.category === 'ownership').length },
  ]

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function openRequest(requestId) {
    setSelectedRequestId(requestId)
    setActionDialog(null)
    setActionMessage('')
  }

  function openAction(action) {
    setActionMessage('')
    setActionDialog(action)
  }

  function confirmReviewAction() {
    if (!selectedRequest || !actionDialog) return
    if (actionDialog !== 'approve' && !actionMessage.trim()) return

    reviewVerificationRequest(
      selectedRequest.id,
      actionDialog,
      new Date().toISOString().slice(0, 10),
      actionDialog === 'approve' ? '' : actionMessage.trim(),
    )
    setActionDialog(null)
    setActionMessage('')
  }

  const columns = [
    {
      key: 'id',
      label: 'Request ID',
      render: (request) => <span className="admin-verification-request-id">{request.id}</span>,
    },
    {
      key: 'applicant',
      label: 'Applicant',
      render: (request) => (
        <div className="admin-user-identity admin-verification-applicant">
          <span className={`admin-user-avatar ${request.category === 'identity' ? 'admin-user-avatar-owner' : 'admin-user-avatar-tenant'}`}>
            {getInitials(request.applicant.name)}
          </span>
          <span className="admin-user-name-email">
            <span className="admin-user-name">{request.applicant.name}</span>
            <span className="admin-user-email">{request.applicant.email}</span>
          </span>
        </div>
      ),
    },
    {
      key: 'property',
      label: 'Associated property',
      render: (request) => request.property
        ? (
            <span className="admin-verification-property">
              <strong>{request.property.title}</strong>
              <small>{request.property.id} · {request.property.location}</small>
            </span>
          )
        : <span className="admin-verification-no-property">Identity profile only</span>,
    },
    {
      key: 'category',
      label: 'Verification type',
      render: (request) => (
        <span className={`admin-verification-type admin-verification-type-${request.category}`}>
          {request.category === 'identity' ? <UserRound size={13} aria-hidden="true" /> : <Building2 size={13} aria-hidden="true" />}
          {categoryLabels[request.category]}
        </span>
      ),
    },
    {
      key: 'documentTypes',
      label: 'Documents',
      render: (request) => (
        <span className="admin-verification-document-types">
          {request.documentTypes.map((documentType) => <small key={documentType}><FileText size={12} aria-hidden="true" />{documentType}</small>)}
        </span>
      ),
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (request) => formatDate(request.submittedAt),
    },
    {
      key: 'status',
      label: 'Verification status',
      render: (request) => (
        <span className={`admin-verification-status admin-verification-status-${getStatusClass(request)}`}>
          <span />{getStatusLabel(request)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Review',
      render: (request) => (
        <button
          className="admin-button admin-button-secondary admin-verification-review"
          type="button"
          onClick={() => openRequest(request.id)}
        >
          <Eye size={14} aria-hidden="true" />
          {request.status === 'pending' ? 'Review' : 'History'}
        </button>
      ),
    },
  ]

  return (
    <div className="admin-verifications">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Verification Management</h2>
          <p>Review fictional owner identity and property ownership requests.</p>
        </div>
        <span className="admin-user-preview-label"><span /> Local preview only</span>
      </section>

      <section className="admin-stat-grid" aria-label="Verification request statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-panel admin-verification-directory">
        <div className="admin-user-directory-heading">
          <div>
            <h3>Verification requests</h3>
            <p>Identity approval, ownership review, and listing moderation are separate mock workflows.</p>
          </div>
          <span className="admin-user-total">{filteredRequests.length} {filteredRequests.length === 1 ? 'request' : 'requests'}</span>
        </div>

        <nav className="admin-verification-categories" aria-label="Verification categories">
          {categories.map((item) => (
            <button
              className={category === item.id ? 'admin-verification-category-active' : ''}
              type="button"
              key={item.id}
              aria-pressed={category === item.id}
              onClick={() => updateFilters(() => setCategory(item.id))}
            >
              {item.label}<span>{item.count}</span>
            </button>
          ))}
        </nav>

        <div className="admin-user-filters admin-verification-filters">
          <label className="admin-user-search">
            <Search size={17} aria-hidden="true" />
            <span className="admin-sr-only">Search by applicant, property title, or request ID</span>
            <input
              type="search"
              value={search}
              placeholder="Search applicant, property, or request ID..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by verification type</span>
            <select value={typeFilter} onChange={(event) => updateFilters(() => setTypeFilter(event.target.value))}>
              <option value="all">All verification types</option>
              <option value="identity">Owner identity</option>
              <option value="ownership">Property ownership</option>
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by verification status</span>
            <select value={statusFilter} onChange={(event) => updateFilters(() => setStatusFilter(event.target.value))}>
              <option value="all">All statuses</option>
              <option value="pending">Pending review</option>
              <option value="documents-requested">Documents requested</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by submission date</span>
            <select value={dateFilter} onChange={(event) => updateFilters(() => setDateFilter(event.target.value))}>
              <option value="all">All submission dates</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="year">This year</option>
            </select>
          </label>
          <label className="admin-verification-sort">
            <CalendarDays size={15} aria-hidden="true" />
            <span className="admin-sr-only">Sort by submission date</span>
            <select value={sortBy} onChange={(event) => updateFilters(() => setSortBy(event.target.value))}>
              <option value="newest">Newest submitted</option>
              <option value="oldest">Oldest submitted</option>
            </select>
          </label>
        </div>

        {currentRequests.length > 0 ? (
          <DataTable columns={columns} rows={currentRequests} rowKey="id" />
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><Search size={21} aria-hidden="true" /></span>
            <h4>No verification requests found</h4>
            <p>Try a different search or adjust the selected filters.</p>
            <button className="admin-user-clear-button" type="button" onClick={() => updateFilters(() => {
              setCategory('all')
              setSearch('')
              setTypeFilter('all')
              setStatusFilter('all')
              setDateFilter('all')
              setSortBy('newest')
            })}>
              Clear search and filters
            </button>
          </div>
        )}

        {filteredRequests.length > 0 && (
          <div className="admin-user-pagination">
            <span className="admin-user-pagination-summary">
              Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredRequests.length)}</strong> of <strong>{filteredRequests.length}</strong> requests
            </span>
            <nav className="admin-user-pagination-controls" aria-label="Verification request pagination">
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
        )}
      </section>

      <div className="admin-overview-footnote">
        <ShieldCheck size={14} aria-hidden="true" /> All document previews are fictional placeholders; no real identity documents or identifiers are used.
      </div>

      {selectedRequest && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-verification-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-verification-detail-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">{categoryLabels[selectedRequest.category]} · MOCK REQUEST</span>
                <h3 id="admin-verification-detail-title">Verification details</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close verification details" onClick={() => setSelectedRequestId(null)}>
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="admin-verification-detail-summary">
              <span className={`admin-user-avatar admin-user-avatar-large ${selectedRequest.category === 'identity' ? 'admin-user-avatar-owner' : 'admin-user-avatar-tenant'}`}>
                {getInitials(selectedRequest.applicant.name)}
              </span>
              <div>
                <strong>{selectedRequest.applicant.name}</strong>
                <span>{selectedRequest.applicant.email}</span>
                <small>{selectedRequest.id} · Submitted {formatDate(selectedRequest.submittedAt)}</small>
              </div>
              <span className={`admin-verification-status admin-verification-status-${getStatusClass(selectedRequest)}`}>
                <span />{getStatusLabel(selectedRequest)}
              </span>
            </div>

            {selectedRequest.property && (
              <section className="admin-verification-detail-section">
                <h4><Building2 size={15} aria-hidden="true" /> Associated property</h4>
                <div className="admin-verification-property-card">
                  <div>
                    <strong>{selectedRequest.property.title}</strong>
                    <span>{selectedRequest.property.id} · {selectedRequest.property.type}</span>
                    <small><MapPin size={12} aria-hidden="true" />{selectedRequest.property.location}</small>
                  </div>
                  <span>{formatRent(selectedRequest.property.monthlyRentNpr)}</span>
                </div>
              </section>
            )}

            <section className="admin-verification-detail-section">
              <div className="admin-verification-section-heading">
                <h4><FileCheck2 size={15} aria-hidden="true" /> Submitted documents</h4>
                <span>Fictional preview only</span>
              </div>
              <div className="admin-verification-document-grid">
                {selectedRequest.documentTypes.map((documentType, index) => (
                  <article className={`admin-verification-document-card admin-verification-document-${selectedRequest.category}`} key={documentType}>
                    <div className="admin-verification-document-preview">
                      <span className="admin-verification-document-mark">GHARKHOJ · DEMO</span>
                      {selectedRequest.category === 'identity' ? <UserRound size={27} aria-hidden="true" /> : <Building2 size={27} aria-hidden="true" />}
                      <strong>FICTIONAL PLACEHOLDER</strong>
                      <small>No personal data or document number</small>
                    </div>
                    <div className="admin-verification-document-caption">
                      <span>{documentType}</span>
                      <small>Preview {index + 1} · Not an actual document</small>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {selectedRequest.additionalDocumentsMessage && (
              <div className="admin-verification-request-note">
                <Clock3 size={15} aria-hidden="true" />
                <span><strong>Additional documents requested</strong>{selectedRequest.additionalDocumentsMessage}</span>
              </div>
            )}
            {selectedRequest.rejectionReason && (
              <div className="admin-verification-rejection-note">
                <CircleX size={15} aria-hidden="true" />
                <span><strong>Rejection reason</strong>{selectedRequest.rejectionReason}</span>
              </div>
            )}

            <section className="admin-verification-detail-section admin-verification-history-section">
              <div className="admin-verification-section-heading">
                <h4><History size={15} aria-hidden="true" /> Verification history</h4>
                {selectedRequest.reviewedAt && <span>Last reviewed {formatDate(selectedRequest.reviewedAt)}</span>}
              </div>
              <ol className="admin-verification-history">
                {selectedRequest.history.map((item) => (
                  <li key={item.id}>
                    <span className={`admin-verification-history-marker ${item.action === 'Request approved' ? 'admin-history-approved' : ''} ${item.action === 'Request rejected' ? 'admin-history-rejected' : ''}`}>
                      {item.action === 'Request approved' ? <Check size={12} aria-hidden="true" /> : <span />}
                    </span>
                    <div>
                      <strong>{item.action}</strong>
                      <small>{item.actor} · {formatDate(item.at)}</small>
                      {item.message && <p>{item.message}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <div className="admin-user-modal-footer admin-verification-modal-footer">
              <span>Review actions update this browser-session mock state only.</span>
              <div>
                {selectedRequest.status === 'pending' && (
                  <>
                    <button className="admin-button admin-button-primary" type="button" onClick={() => openAction('approve')}>
                      <CircleCheck size={14} aria-hidden="true" />Approve
                    </button>
                    <button className="admin-button admin-verification-secondary-action" type="button" onClick={() => openAction('request-documents')}>
                      Request documents
                    </button>
                    <button className="admin-button admin-verification-danger-action" type="button" onClick={() => openAction('reject')}>
                      <CircleX size={14} aria-hidden="true" />Reject
                    </button>
                  </>
                )}
                <button className="admin-button admin-button-secondary" type="button" onClick={() => setSelectedRequestId(null)}>Close</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {selectedRequest && actionDialog && (
        <div className="admin-modal-backdrop admin-verification-action-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-verification-action-title">
            <div className={`admin-user-confirm-icon ${actionDialog === 'approve' ? 'admin-confirm-reactivate' : 'admin-confirm-suspend'}`}>
              {actionDialog === 'approve' ? <Check size={21} aria-hidden="true" /> : <FileText size={20} aria-hidden="true" />}
            </div>
            <h3 id="admin-verification-action-title">
              {actionDialog === 'approve' && 'Approve verification request?'}
              {actionDialog === 'reject' && 'Reject verification request?'}
              {actionDialog === 'request-documents' && 'Request additional documents?'}
            </h3>
            <p>
              {actionDialog === 'approve' && `${selectedRequest.applicant.name}'s ${categoryLabels[selectedRequest.category].toLocaleLowerCase()} request will be approved in this preview.`}
              {actionDialog === 'reject' && 'Provide a required reason. The request will be marked rejected locally.'}
              {actionDialog === 'request-documents' && 'Explain which fictional placeholder documents are needed. The request will remain pending.'}
            </p>
            {actionDialog !== 'approve' && (
              <label className="admin-owner-reason-field">
                <span>{actionDialog === 'reject' ? 'Reason for rejection' : 'Message to applicant'}</span>
                <textarea
                  value={actionMessage}
                  onChange={(event) => setActionMessage(event.target.value)}
                  placeholder={actionDialog === 'reject' ? 'Explain what needs to be corrected...' : 'Explain which documents are needed...'}
                  rows={3}
                />
              </label>
            )}
            <span className="admin-user-confirm-note">Mock-only action. Identity status, ownership status, listing approval, and account status remain separate.</span>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setActionDialog(null)}>Cancel</button>
              <button
                className={`admin-button ${actionDialog === 'approve' ? 'admin-button-primary' : 'admin-user-confirm-danger'}`}
                type="button"
                disabled={actionDialog !== 'approve' && !actionMessage.trim()}
                onClick={confirmReviewAction}
              >
                {actionDialog === 'approve' && 'Approve request'}
                {actionDialog === 'reject' && 'Confirm rejection'}
                {actionDialog === 'request-documents' && 'Send document request'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default VerificationManagementPage
