import useAdminMockData from '../context/useAdminMockData.js'
import { syncScan } from '../data/aiMockData.js'
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Eye,
  FileText,
  Flag,
  History,
  MapPin,
  Search,
  ShieldAlert,
  UserRound,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import { initialMockRentalAgreements } from '../data/rentalAgreementsMockData.js'

const pageSize = 6
const dayInMilliseconds = 24 * 60 * 60 * 1000

const agreementStatusLabels = {
  active: 'Active',
  'pending-acceptance': 'Pending acceptance',
  expired: 'Expired',
  terminated: 'Terminated',
}

const scanStatusLabels = {
  'not-scanned': 'Not scanned',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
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
  return `NPR ${amount.toLocaleString('en-IN')}`
}

function daysFromToday(date) {
  const today = new Date()
  const todayStart = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((Date.parse(`${date}T00:00:00Z`) - todayStart) / dayInMilliseconds)
}

function isApproachingExpiry(agreement) {
  const daysUntilEnd = daysFromToday(agreement.endDate)
  return agreement.status === 'active' && daysUntilEnd >= 0 && daysUntilEnd <= 30
}

function getRentalDuration(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00Z`)
  const end = new Date(`${endDate}T00:00:00Z`)
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12
    + end.getUTCMonth() - start.getUTCMonth()
  if (end.getUTCDate() >= start.getUTCDate()) months += 1
  return `${months} ${months === 1 ? 'month' : 'months'}`
}

function matchesRentalDate(agreement, filter) {
  const daysUntilStart = daysFromToday(agreement.startDate)

  if (filter === 'upcoming') return daysUntilStart > 0
  if (filter === 'current') return agreement.status === 'active' && daysUntilStart <= 0 && daysFromToday(agreement.endDate) >= 0
  if (filter === 'expiring') return isApproachingExpiry(agreement)
  if (filter === 'ended') return agreement.status === 'expired' || agreement.status === 'terminated'
  return true
}

function getAcceptanceLabel(status) {
  if (status === 'accepted') return 'Accepted'
  if (status === 'declined') return 'Declined'
  return 'Awaiting acceptance'
}

function RentalAgreementsPage() {
  const { aiRequests } = useAdminMockData()
  const [agreements, setAgreements] = useState(() => initialMockRentalAgreements.map(a => syncScan(a, aiRequests)))
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [scanFilter, setScanFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [sortBy, setSortBy] = useState('end-soonest')
  const [page, setPage] = useState(1)
  const [selectedAgreementId, setSelectedAgreementId] = useState(null)
  const [flagDialogOpen, setFlagDialogOpen] = useState(false)
  const [flagReason, setFlagReason] = useState('')

  const filteredAgreements = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return agreements
      .filter((agreement) => {
        const matchesSearch = !query
          || agreement.id.toLocaleLowerCase().includes(query)
          || agreement.tenant.name.toLocaleLowerCase().includes(query)
          || agreement.owner.name.toLocaleLowerCase().includes(query)
          || agreement.property.title.toLocaleLowerCase().includes(query)
        const matchesStatus = statusFilter === 'all' || agreement.status === statusFilter
        const matchesScan = scanFilter === 'all' || agreement.scanStatus === scanFilter
        return matchesSearch && matchesStatus && matchesScan && matchesRentalDate(agreement, dateFilter)
      })
      .sort((first, second) => {
        if (sortBy === 'start-soonest') return first.startDate.localeCompare(second.startDate)
        if (sortBy === 'start-latest') return second.startDate.localeCompare(first.startDate)
        if (sortBy === 'end-latest') return second.endDate.localeCompare(first.endDate)
        return first.endDate.localeCompare(second.endDate)
      })
  }, [agreements, search, statusFilter, scanFilter, dateFilter, sortBy])

  const pageCount = Math.ceil(filteredAgreements.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentAgreements = filteredAgreements.slice((activePage - 1) * pageSize, activePage * pageSize)
  const selectedAgreement = agreements.find((agreement) => agreement.id === selectedAgreementId)

  const activeCount = agreements.filter((agreement) => agreement.status === 'active').length
  const pendingCount = agreements.filter((agreement) => agreement.status === 'pending-acceptance').length
  const expiredCount = agreements.filter((agreement) => agreement.status === 'expired').length
  const stats = [
    { label: 'Total rental agreements', value: agreements.length.toLocaleString(), caption: 'fictional records', icon: 'rentals', tone: 'teal' },
    { label: 'Active agreements', value: activeCount.toLocaleString(), caption: 'current rental terms', icon: 'verified', tone: 'blue' },
    { label: 'Pending acceptance', value: pendingCount.toLocaleString(), caption: 'awaiting one or both parties', icon: 'pending', tone: 'amber' },
    { label: 'Expired agreements', value: expiredCount.toLocaleString(), caption: 'rental period completed', icon: 'rejected', tone: 'rose' },
  ]

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function openAgreement(agreementId, flagOnOpen = false) {
    setSelectedAgreementId(agreementId)
    setFlagDialogOpen(flagOnOpen)
    setFlagReason('')
  }

  function openFlagDialog() {
    setFlagReason('')
    setFlagDialogOpen(true)
  }

  function flagForManualReview() {
    if (!selectedAgreement || !flagReason.trim() || selectedAgreement.manualReview) return

    const flaggedAt = new Date().toISOString().slice(0, 10)
    const reason = flagReason.trim()
    setAgreements((currentAgreements) => currentAgreements.map((agreement) => (
      agreement.id === selectedAgreement.id
        ? {
            ...agreement,
            manualReview: { reason, flaggedAt },
            history: [...agreement.history, {
              id: `manual-review-${flaggedAt}`,
              action: 'Flagged for manual review',
              at: flaggedAt,
              actor: 'GharKhoj Admin (mock)',
              message: reason,
            }],
          }
        : agreement
    )))
    setFlagDialogOpen(false)
    setFlagReason('')
  }

  const columns = [
    {
      key: 'id',
      label: 'Agreement ID',
      render: (agreement) => <span className="admin-agreement-id">{agreement.id}</span>,
    },
    {
      key: 'property',
      label: 'Property',
      render: (agreement) => (
        <span className="admin-agreement-property">
          <strong>{agreement.property.title}</strong>
          <small><MapPin size={11} aria-hidden="true" />{agreement.property.location}</small>
        </span>
      ),
    },
    {
      key: 'tenant',
      label: 'Tenant',
      render: (agreement) => (
        <span className="admin-agreement-person">
          <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(agreement.tenant.name)}</span>
          {agreement.tenant.name}
        </span>
      ),
    },
    {
      key: 'owner',
      label: 'Property owner',
      render: (agreement) => (
        <span className="admin-agreement-person">
          <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(agreement.owner.name)}</span>
          {agreement.owner.name}
        </span>
      ),
    },
    {
      key: 'monthlyRentNpr',
      label: 'Monthly rent',
      render: (agreement) => <span className="admin-agreement-money">{formatRent(agreement.monthlyRentNpr)}</span>,
    },
    {
      key: 'securityDepositNpr',
      label: 'Security deposit',
      render: (agreement) => <span className="admin-agreement-money">{formatRent(agreement.securityDepositNpr)}</span>,
    },
    {
      key: 'startDate',
      label: 'Rental start',
      render: (agreement) => formatDate(agreement.startDate),
    },
    {
      key: 'endDate',
      label: 'Rental end',
      render: (agreement) => (
        <span className={`admin-agreement-end-date ${isApproachingExpiry(agreement) ? 'admin-agreement-expiring' : ''}`}>
          {formatDate(agreement.endDate)}
          {isApproachingExpiry(agreement) && <small><AlertTriangle size={11} aria-hidden="true" />Expires in {daysFromToday(agreement.endDate)} days</small>}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Agreement status',
      render: (agreement) => (
        <span className="admin-agreement-status-stack">
          <span className={`admin-agreement-status admin-agreement-status-${agreement.status}`}>
            <span />{agreementStatusLabels[agreement.status]}
          </span>
          {agreement.manualReview && <small className="admin-agreement-flag-label"><Flag size={11} aria-hidden="true" />Manual review</small>}
        </span>
      ),
    },
    {
      key: 'scanStatus',
      label: 'AI scan',
      render: (agreement) => (
        <span className={`admin-agreement-scan admin-agreement-scan-${agreement.scanStatus}`}>
          <span />{scanStatusLabels[agreement.scanStatus]}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (agreement) => (
        <div className="admin-agreement-actions">
          <button className="admin-user-action-button" type="button" aria-label={`View ${agreement.id} details`} title="View details" onClick={() => openAgreement(agreement.id)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          <button
            className={`admin-user-action-button ${agreement.manualReview ? 'admin-agreement-flagged-action' : 'admin-agreement-flag-action'}`}
            type="button"
            aria-label={agreement.manualReview ? `View manual review flag for ${agreement.id}` : `Flag ${agreement.id} for manual review`}
            title={agreement.manualReview ? 'View manual review flag' : 'Flag for manual review'}
            onClick={() => openAgreement(agreement.id, !agreement.manualReview)}
          >
            <Flag size={15} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="admin-rental-agreements">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Rental Agreements</h2>
          <p>Monitor agreement status, upcoming expirations, and simulated document scans.</p>
        </div>
        <span className="admin-user-preview-label"><span /> Local preview only</span>
      </section>

      <section className="admin-stat-grid" aria-label="Rental agreement statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-panel admin-agreement-directory">
        <div className="admin-user-directory-heading">
          <div>
            <h3>Rental agreement directory</h3>
            <p>Fictional agreement records linked to existing mock tenants, owners, and properties.</p>
          </div>
          <span className="admin-user-total">{filteredAgreements.length} {filteredAgreements.length === 1 ? 'agreement' : 'agreements'}</span>
        </div>

        <div className="admin-user-filters admin-agreement-filters">
          <label className="admin-user-search">
            <Search size={17} aria-hidden="true" />
            <span className="admin-sr-only">Search agreements by ID, tenant, owner, or property</span>
            <input
              type="search"
              value={search}
              placeholder="Search ID, tenant, owner, or property..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by agreement status</span>
            <select value={statusFilter} onChange={(event) => updateFilters(() => setStatusFilter(event.target.value))}>
              <option value="all">All agreement statuses</option>
              <option value="active">Active</option>
              <option value="pending-acceptance">Pending acceptance</option>
              <option value="expired">Expired</option>
              <option value="terminated">Terminated</option>
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by AI scan status</span>
            <select value={scanFilter} onChange={(event) => updateFilters(() => setScanFilter(event.target.value))}>
              <option value="all">All AI scan statuses</option>
              {Object.entries(scanStatusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by rental dates</span>
            <select value={dateFilter} onChange={(event) => updateFilters(() => setDateFilter(event.target.value))}>
              <option value="all">All rental dates</option>
              <option value="upcoming">Upcoming starts</option>
              <option value="current">Currently active dates</option>
              <option value="expiring">Ending in 30 days</option>
              <option value="ended">Ended agreements</option>
            </select>
          </label>
          <label className="admin-agreement-sort">
            <CalendarDays size={15} aria-hidden="true" />
            <span className="admin-sr-only">Sort by rental dates</span>
            <select value={sortBy} onChange={(event) => updateFilters(() => setSortBy(event.target.value))}>
              <option value="end-soonest">Rental end: soonest</option>
              <option value="end-latest">Rental end: latest</option>
              <option value="start-soonest">Rental start: soonest</option>
              <option value="start-latest">Rental start: latest</option>
            </select>
          </label>
        </div>

        {currentAgreements.length > 0 ? (
          <DataTable columns={columns} rows={currentAgreements} rowKey="id" />
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><Search size={21} aria-hidden="true" /></span>
            <h4>No rental agreements found</h4>
            <p>Try a different search or adjust the selected filters.</p>
            <button className="admin-user-clear-button" type="button" onClick={() => updateFilters(() => {
              setSearch('')
              setStatusFilter('all')
              setScanFilter('all')
              setDateFilter('all')
              setSortBy('end-soonest')
            })}>
              Clear search and filters
            </button>
          </div>
        )}

        {filteredAgreements.length > 0 && (
          <div className="admin-user-pagination">
            <span className="admin-user-pagination-summary">
              Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredAgreements.length)}</strong> of <strong>{filteredAgreements.length}</strong> agreements
            </span>
            <nav className="admin-user-pagination-controls" aria-label="Rental agreement pagination">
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
        <ShieldAlert size={14} aria-hidden="true" />
        AI scan results are simulated and informational only; they are not confirmed legal findings and require human review.
      </div>

      {selectedAgreement && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-agreement-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-agreement-detail-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">RENTAL AGREEMENT · FICTIONAL PREVIEW</span>
                <h3 id="admin-agreement-detail-title">{selectedAgreement.id}</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close agreement details" onClick={() => setSelectedAgreementId(null)}>
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="admin-agreement-detail-heading">
              <div>
                <strong>{selectedAgreement.property.title}</strong>
                <span><MapPin size={12} aria-hidden="true" />{selectedAgreement.property.location}</span>
              </div>
              <span className={`admin-agreement-status admin-agreement-status-${selectedAgreement.status}`}>
                <span />{agreementStatusLabels[selectedAgreement.status]}
              </span>
            </div>

            {isApproachingExpiry(selectedAgreement) && (
              <div className="admin-agreement-expiry-notice">
                <AlertTriangle size={15} aria-hidden="true" />
                <span><strong>Agreement approaching expiry</strong>Rental ends in {daysFromToday(selectedAgreement.endDate)} days, on {formatDate(selectedAgreement.endDate)}.</span>
              </div>
            )}

            <section className="admin-agreement-detail-section">
              <h4><CalendarDays size={15} aria-hidden="true" /> Rental terms · read only</h4>
              <div className="admin-agreement-terms-grid">
                <article><span>Rental duration</span><strong>{getRentalDuration(selectedAgreement.startDate, selectedAgreement.endDate)}</strong></article>
                <article><span>Monthly rent</span><strong>{formatRent(selectedAgreement.monthlyRentNpr)}</strong></article>
                <article><span>Security deposit</span><strong>{formatRent(selectedAgreement.securityDepositNpr)}</strong></article>
                <article><span>Start date</span><strong>{formatDate(selectedAgreement.startDate)}</strong></article>
                <article><span>End date</span><strong>{formatDate(selectedAgreement.endDate)}</strong></article>
              </div>
              <p className="admin-agreement-readonly-note">Admins can monitor this fictional record but cannot edit signed terms or accept on either party&apos;s behalf.</p>
            </section>

            <section className="admin-agreement-detail-section">
              <h4><UserRound size={15} aria-hidden="true" /> Party acceptance status</h4>
              <div className="admin-agreement-parties">
                <article>
                  <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(selectedAgreement.tenant.name)}</span>
                  <span><strong>{selectedAgreement.tenant.name}</strong><small>{selectedAgreement.tenant.email}</small></span>
                  <span className={`admin-agreement-acceptance admin-agreement-acceptance-${selectedAgreement.tenantAcceptance}`}>
                    {selectedAgreement.tenantAcceptance === 'accepted' ? <CircleCheck size={13} aria-hidden="true" /> : <Clock3 size={13} aria-hidden="true" />}
                    Tenant · {getAcceptanceLabel(selectedAgreement.tenantAcceptance)}
                  </span>
                </article>
                <article>
                  <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(selectedAgreement.owner.name)}</span>
                  <span><strong>{selectedAgreement.owner.name}</strong><small>{selectedAgreement.owner.email}</small></span>
                  <span className={`admin-agreement-acceptance admin-agreement-acceptance-${selectedAgreement.ownerAcceptance}`}>
                    {selectedAgreement.ownerAcceptance === 'accepted' ? <CircleCheck size={13} aria-hidden="true" /> : <Clock3 size={13} aria-hidden="true" />}
                    Owner · {getAcceptanceLabel(selectedAgreement.ownerAcceptance)}
                  </span>
                </article>
              </div>
            </section>

            <section className="admin-agreement-detail-section">
              <div className="admin-agreement-section-heading">
                <h4><FileText size={15} aria-hidden="true" /> Agreement document preview</h4>
                <span>Fictional sample · no signatures</span>
              </div>
              <div className="admin-agreement-document-preview">
                <div className="admin-agreement-document-topline">
                  <span>GHARKHOJ</span>
                  <span>FICTIONAL AGREEMENT</span>
                </div>
                <div className="admin-agreement-document-title">Residential Rental Agreement</div>
                <div className="admin-agreement-document-id">{selectedAgreement.id}</div>
                <div className="admin-agreement-document-lines"><i /><i /><i /><i /></div>
                <div className="admin-agreement-document-watermark">MOCK PREVIEW · NOT A SIGNED CONTRACT</div>
              </div>
              <p className="admin-agreement-private-note">This view contains summary metadata only; no private or signed rental document is stored or exposed.</p>
            </section>

            <section className="admin-agreement-detail-section">
              <div className="admin-agreement-section-heading">
                <h4><ShieldAlert size={15} aria-hidden="true" /> AI legal document scanner · simulated</h4>
                <span className={`admin-agreement-scan admin-agreement-scan-${selectedAgreement.scanStatus}`}>
                  <span />{scanStatusLabels[selectedAgreement.scanStatus]}
                </span>
              </div>
              <div className={`admin-agreement-ai-summary admin-agreement-ai-${selectedAgreement.scanStatus}`}>
                <p>{selectedAgreement.scanSummary}</p>
                {selectedAgreement.observations && (
                  <ul>
                    {selectedAgreement.observations.map((observation) => (
                      <li key={observation.clause}>
                        <span className={`admin-agreement-observation admin-observation-${observation.status}`}>
                          {observation.status === 'detected' ? <Check size={12} aria-hidden="true" /> : <AlertTriangle size={12} aria-hidden="true" />}
                          {observation.clause}
                        </span>
                        <span>{observation.result}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="admin-agreement-ai-disclaimer">
                <ShieldAlert size={14} aria-hidden="true" />
                <span><strong>Informational only.</strong> These are simulated AI-generated observations, not confirmed legal findings. A qualified human reviewer must assess any actual agreement. No AI API is connected.</span>
              </div>
            </section>

            {selectedAgreement.manualReview && (
              <div className="admin-agreement-manual-review">
                <Flag size={15} aria-hidden="true" />
                <span><strong>Flagged for manual review · {formatDate(selectedAgreement.manualReview.flaggedAt)}</strong>{selectedAgreement.manualReview.reason}</span>
              </div>
            )}

            <section className="admin-agreement-detail-section admin-agreement-history-section">
              <h4><History size={15} aria-hidden="true" /> Agreement activity history</h4>
              <ol className="admin-agreement-history">
                {selectedAgreement.history.map((item) => (
                  <li key={item.id}>
                    <span className={item.action === 'Flagged for manual review' ? 'admin-agreement-history-flagged' : ''}>
                      {item.action === 'Flagged for manual review' ? <Flag size={11} aria-hidden="true" /> : <span />}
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

            <div className="admin-user-modal-footer admin-agreement-modal-footer">
              <span>Mock monitoring only · Signed agreement terms are read-only.</span>
              <div>
                {!selectedAgreement.manualReview && (
                  <button className="admin-button admin-agreement-flag-button" type="button" onClick={openFlagDialog}>
                    <Flag size={14} aria-hidden="true" />Flag for manual review
                  </button>
                )}
                <button className="admin-button admin-button-secondary" type="button" onClick={() => setSelectedAgreementId(null)}>Close</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {selectedAgreement && flagDialogOpen && (
        <div className="admin-modal-backdrop admin-agreement-flag-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-agreement-flag-title">
            <div className="admin-user-confirm-icon admin-agreement-flag-icon"><Flag size={20} aria-hidden="true" /></div>
            <h3 id="admin-agreement-flag-title">Flag agreement for manual review?</h3>
            <p>{selectedAgreement.id} will be marked for human follow-up in this local preview. Agreement terms and party acceptance will not change.</p>
            <label className="admin-owner-reason-field">
              <span>Reason for manual review</span>
              <textarea
                value={flagReason}
                onChange={(event) => setFlagReason(event.target.value)}
                placeholder="Explain what needs a human review..."
                rows={3}
              />
            </label>
            <span className="admin-user-confirm-note">This only updates fictional agreement metadata in the current page. No signed document or live agreement is changed.</span>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setFlagDialogOpen(false)}>Cancel</button>
              <button className="admin-button admin-agreement-flag-confirm" type="button" disabled={!flagReason.trim()} onClick={flagForManualReview}>
                Flag for review
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default RentalAgreementsPage
