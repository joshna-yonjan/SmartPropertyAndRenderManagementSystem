import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Eye,
  Mail,
  MapPin,
  Phone,
  Search,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import useAdminMockData from '../context/useAdminMockData.js'

const pageSize = 5

const verificationLabels = {
  verified: 'Verified',
  pending: 'Pending review',
  rejected: 'Rejected',
}

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

function formatDate(date) {
  if (!date) return 'Not reviewed'

  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatRent(amount) {
  return `NPR ${amount.toLocaleString('en-IN')} / mo`
}

function PropertyOwnersPage() {
  const { owners, reviewOwnerIdentity } = useAdminMockData()
  const [search, setSearch] = useState('')
  const [verificationFilter, setVerificationFilter] = useState('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const filteredOwners = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return owners.filter((owner) => {
      const matchesSearch = !query
        || owner.name.toLocaleLowerCase().includes(query)
        || owner.email.toLocaleLowerCase().includes(query)
      const matchesVerification = verificationFilter === 'all'
        || owner.verificationStatus === verificationFilter
      const matchesAccount = accountFilter === 'all' || owner.status === accountFilter
      return matchesSearch && matchesVerification && matchesAccount
    })
  }, [owners, search, verificationFilter, accountFilter])

  const pageCount = Math.ceil(filteredOwners.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentOwners = filteredOwners.slice((activePage - 1) * pageSize, activePage * pageSize)
  const modalOwner = owners.find((owner) => owner.id === modal?.ownerId)
  const verifiedCount = owners.filter((owner) => owner.verificationStatus === 'verified').length
  const pendingCount = owners.filter((owner) => owner.verificationStatus === 'pending').length
  const rejectedCount = owners.filter((owner) => owner.verificationStatus === 'rejected').length

  const stats = [
    { label: 'Total property owners', value: owners.length.toLocaleString(), caption: 'accounts in preview', icon: 'owners', tone: 'teal' },
    { label: 'Verified owners', value: verifiedCount.toLocaleString(), caption: 'verification complete', icon: 'verified', tone: 'blue' },
    { label: 'Pending verifications', value: pendingCount.toLocaleString(), caption: 'awaiting review', icon: 'pending', tone: 'amber' },
    { label: 'Rejected verifications', value: rejectedCount.toLocaleString(), caption: 'review required', icon: 'rejected', tone: 'rose' },
  ]

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function openModal(type, ownerId) {
    setRejectionReason('')
    setModal({ type, ownerId })
  }

  function confirmVerificationAction() {
    if (!modalOwner || !['approve', 'reject'].includes(modal?.type)) return
    if (modal.type === 'reject' && !rejectionReason.trim()) return

    const decisionDate = new Date().toISOString().slice(0, 10)
    reviewOwnerIdentity(
      modalOwner.id,
      modal.type,
      decisionDate,
      modal.type === 'reject' ? rejectionReason.trim() : '',
    )
    setModal(null)
    setRejectionReason('')
  }

  const columns = [
    {
      key: 'name',
      label: 'Property owner',
      render: (owner) => (
        <div className="admin-user-identity">
          <span className={`admin-user-avatar admin-user-avatar-${owner.role === 'tenant' ? 'tenant' : 'owner'}`}>
            {getInitials(owner.name)}
          </span>
          <span className="admin-user-name-email">
            <span className="admin-user-name">{owner.name}</span>
            <span className="admin-user-email">{owner.email}</span>
          </span>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (owner) => <span className="admin-owner-phone">{owner.phone}</span>,
    },
    {
      key: 'location',
      label: 'Location',
      render: (owner) => <span className="admin-owner-location"><MapPin size={13} aria-hidden="true" />{owner.location}</span>,
    },
    {
      key: 'listings',
      label: 'Listings',
      render: (owner) => <span className="admin-owner-listing-count">{owner.listings.length}</span>,
    },
    {
      key: 'registeredAt',
      label: 'Registered',
      render: (owner) => formatDate(owner.registeredAt),
    },
    {
      key: 'verificationStatus',
      label: 'Verification',
      render: (owner) => (
        <span className={`admin-owner-verification admin-owner-verification-${owner.verificationStatus}`}>
          <span />{verificationLabels[owner.verificationStatus]}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Account',
      render: (owner) => (
        <span className={`admin-user-status admin-user-status-${owner.status}`}>
          <span />{owner.status === 'active' ? 'Active' : 'Suspended'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (owner) => (
        <div className="admin-owner-actions">
          <button className="admin-user-action-button" type="button" aria-label={`View ${owner.name} details`} title="View details" onClick={() => openModal('details', owner.id)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          <button className="admin-user-action-button" type="button" aria-label={`View ${owner.name} listings`} title="View property listings" onClick={() => openModal('listings', owner.id)}>
            <Building2 size={16} aria-hidden="true" />
          </button>
          {owner.verificationStatus === 'pending' && (
            <>
              <button className="admin-user-action-button admin-owner-approve-action" type="button" aria-label={`Approve ${owner.name}`} title="Approve verification" onClick={() => openModal('approve', owner.id)}>
                <CircleCheck size={16} aria-hidden="true" />
              </button>
              <button className="admin-user-action-button admin-owner-reject-action" type="button" aria-label={`Reject ${owner.name}`} title="Reject verification" onClick={() => openModal('reject', owner.id)}>
                <CircleX size={16} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="admin-owner-management">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Property Owners</h2>
          <p>Review owner profiles, property listings, and verification status.</p>
        </div>
        <span className="admin-user-preview-label"><span /> Local preview only</span>
      </section>

      <section className="admin-stat-grid" aria-label="Property owner statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-panel admin-user-directory">
        <div className="admin-user-directory-heading">
          <div>
            <h3>Property owner directory</h3>
            <p>Owner records are shared with the User Management mock directory.</p>
          </div>
          <span className="admin-user-total">{filteredOwners.length} {filteredOwners.length === 1 ? 'owner' : 'owners'}</span>
        </div>

        <div className="admin-user-filters admin-owner-filters">
          <label className="admin-user-search">
            <Search size={17} aria-hidden="true" />
            <span className="admin-sr-only">Search owners by name or email</span>
            <input
              type="search"
              value={search}
              placeholder="Search owners by name or email..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by verification status</span>
            <select value={verificationFilter} onChange={(event) => updateFilters(() => setVerificationFilter(event.target.value))}>
              <option value="all">All verifications</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending review</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by account status</span>
            <select value={accountFilter} onChange={(event) => updateFilters(() => setAccountFilter(event.target.value))}>
              <option value="all">All account statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </label>
        </div>

        {currentOwners.length > 0 ? (
          <DataTable columns={columns} rows={currentOwners} rowKey="id" />
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><Search size={21} aria-hidden="true" /></span>
            <h4>No property owners found</h4>
            <p>Try a different name or email, or adjust the selected filters.</p>
            <button className="admin-user-clear-button" type="button" onClick={() => {
              updateFilters(() => {
                setSearch('')
                setVerificationFilter('all')
                setAccountFilter('all')
              })
            }}>
              Clear search and filters
            </button>
          </div>
        )}

        {filteredOwners.length > 0 && (
          <div className="admin-user-pagination">
            <span className="admin-user-pagination-summary">
              Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredOwners.length)}</strong> of <strong>{filteredOwners.length}</strong> owners
            </span>
            <nav className="admin-user-pagination-controls" aria-label="Property owner pagination">
              <button type="button" aria-label="Previous page" disabled={activePage === 1} onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 1))}>
                <ChevronLeft size={16} />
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
                <ChevronRight size={16} />
              </button>
            </nav>
          </div>
        )}
      </section>

      <div className="admin-overview-footnote">
        <Building2 size={14} aria-hidden="true" /> Mock owner, verification, and property information only. No live accounts or review actions are connected.
      </div>

      {modalOwner && modal?.type === 'details' && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal" role="dialog" aria-modal="true" aria-labelledby="admin-owner-details-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">MOCK OWNER ACCOUNT</span>
                <h3 id="admin-owner-details-title">Owner details</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close owner details" onClick={() => setModal(null)}>
                <X size={19} />
              </button>
            </div>
            <div className="admin-user-detail-profile">
              <span className="admin-user-avatar admin-user-avatar-owner admin-user-avatar-large">{getInitials(modalOwner.name)}</span>
              <div>
                <h4>{modalOwner.name}</h4>
                <span>{modalOwner.id}</span>
              </div>
            </div>
            <dl className="admin-user-details-list">
              <div><dt>Email address</dt><dd><Mail size={14} aria-hidden="true" />{modalOwner.email}</dd></div>
              <div><dt>Phone</dt><dd><Phone size={14} aria-hidden="true" />{modalOwner.phone}</dd></div>
              <div><dt>Location</dt><dd><MapPin size={14} aria-hidden="true" />{modalOwner.location}</dd></div>
              <div><dt>Registration date</dt><dd>{formatDate(modalOwner.registeredAt)}</dd></div>
              <div><dt>Account status</dt><dd><span className={`admin-user-status admin-user-status-${modalOwner.status}`}><span />{modalOwner.status === 'active' ? 'Active' : 'Suspended'}</span></dd></div>
              <div><dt>Verification status</dt><dd><span className={`admin-owner-verification admin-owner-verification-${modalOwner.verificationStatus}`}><span />{verificationLabels[modalOwner.verificationStatus]}</span></dd></div>
              <div><dt>Document type</dt><dd>{modalOwner.verification.documentType}</dd></div>
              <div><dt>Document reference</dt><dd>{modalOwner.verification.documentReference}</dd></div>
              <div><dt>Submitted</dt><dd>{formatDate(modalOwner.verification.submittedAt)}</dd></div>
              <div><dt>Reviewed</dt><dd>{formatDate(modalOwner.verification.reviewedAt)}</dd></div>
              {modalOwner.rejectionReason && <div className="admin-owner-rejection-detail"><dt>Rejection reason</dt><dd>{modalOwner.rejectionReason}</dd></div>}
            </dl>
            <div className="admin-user-modal-footer">
              <button className="admin-button admin-button-primary" type="button" onClick={() => openModal('listings', modalOwner.id)}>
                <Building2 size={15} aria-hidden="true" />View listings ({modalOwner.listings.length})
              </button>
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setModal(null)}>Close</button>
            </div>
          </section>
        </div>
      )}

      {modalOwner && modal?.type === 'listings' && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-owner-listings-modal" role="dialog" aria-modal="true" aria-labelledby="admin-owner-listings-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">ASSOCIATED PROPERTIES · MOCK DATA</span>
                <h3 id="admin-owner-listings-title">{modalOwner.name}&apos;s listings</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close property listings" onClick={() => setModal(null)}>
                <X size={19} />
              </button>
            </div>
            {modalOwner.listings.length > 0 ? (
              <div className="admin-owner-listings">
                {modalOwner.listings.map((listing) => (
                  <article className="admin-owner-listing-card" key={listing.id}>
                    <span className="admin-owner-listing-icon"><Building2 size={17} aria-hidden="true" /></span>
                    <div className="admin-owner-listing-copy">
                      <span className="admin-owner-listing-title">{listing.title}</span>
                      <span className="admin-owner-listing-location"><MapPin size={12} aria-hidden="true" />{listing.location}</span>
                      <span className="admin-owner-listing-meta">{listing.id} · {formatRent(listing.monthlyRentNpr)}</span>
                    </div>
                    <span className={`admin-owner-listing-status admin-owner-listing-status-${listing.status.toLowerCase()}`}>{listing.status}</span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="admin-user-empty admin-owner-no-listings">
                <span className="admin-user-empty-icon"><Building2 size={21} aria-hidden="true" /></span>
                <h4>No associated listings</h4>
                <p>This mock owner does not have property listings yet.</p>
              </div>
            )}
            <div className="admin-user-modal-footer">
              <span>{modalOwner.listings.length} mock {modalOwner.listings.length === 1 ? 'listing' : 'listings'}</span>
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setModal(null)}>Close</button>
            </div>
          </section>
        </div>
      )}

      {modalOwner && ['approve', 'reject'].includes(modal?.type) && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-owner-confirm-title">
            <div className={`admin-user-confirm-icon ${modal.type === 'approve' ? 'admin-confirm-reactivate' : 'admin-confirm-suspend'}`}>
              {modal.type === 'approve' ? <Check size={21} aria-hidden="true" /> : <CircleX size={21} aria-hidden="true" />}
            </div>
            <h3 id="admin-owner-confirm-title">{modal.type === 'approve' ? 'Approve owner verification?' : 'Reject owner verification?'}</h3>
            <p>
              {modal.type === 'approve'
                ? `${modalOwner.name} will be marked verified in this local preview.`
                : `${modalOwner.name} will be marked rejected in this local preview.`}
            </p>
            {modal.type === 'reject' && (
              <label className="admin-owner-reason-field">
                <span>Reason for rejection</span>
                <textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Explain what information or document needs to be corrected..."
                  rows={3}
                />
              </label>
            )}
            <span className="admin-user-confirm-note">This only updates fictional verification data in the current page. No account or platform operation will be performed.</span>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setModal(null)}>Cancel</button>
              <button
                className={`admin-button ${modal.type === 'approve' ? 'admin-button-primary' : 'admin-user-confirm-danger'}`}
                type="button"
                disabled={modal.type === 'reject' && !rejectionReason.trim()}
                onClick={confirmVerificationAction}
              >
                {modal.type === 'approve' ? 'Approve verification' : 'Confirm rejection'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default PropertyOwnersPage
