import { useLocation } from 'react-router-dom'
import {
  ArrowUpDown,
  Bath,
  BedDouble,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Eye,
  MapPin,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import useAdminMockData from '../context/useAdminMockData.js'
import { initialMockPropertyListings } from '../data/propertyListingsMockData.js'

const pageSize = 6

const approvalLabels = {
  published: 'Published',
  pending: 'Pending review',
  rejected: 'Rejected',
  unpublished: 'Unpublished',
}

const availabilityLabels = {
  available: 'Available',
  rented: 'Rented',
  unavailable: 'Unavailable',
}

const propertyTypes = [...new Set(initialMockPropertyListings.map((listing) => listing.type))].sort()
const propertyCities = [...new Set(initialMockPropertyListings.map((listing) => listing.city))].sort()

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

function PropertyListingsPage() {
  const { listings, setListings } = useAdminMockData()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [cityFilter, setCityFilter] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [approvalFilter, setApprovalFilter] = useState('all')
  const [sortBy, setSortBy] = useState('submitted-newest')
  const [page, setPage] = useState(1)
  const { state } = useLocation()
  const [modal, setModal] = useState(state?.listingId ? { type: 'details', listingId: state.listingId } : null)
  const [rejectionReason, setRejectionReason] = useState('')

  const filteredListings = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return listings
      .filter((listing) => {
        const matchesSearch = !query
          || listing.title.toLocaleLowerCase().includes(query)
          || listing.location.toLocaleLowerCase().includes(query)
          || listing.owner.name.toLocaleLowerCase().includes(query)
        const matchesType = typeFilter === 'all' || listing.type === typeFilter
        const matchesCity = cityFilter === 'all' || listing.city === cityFilter
        const matchesAvailability = availabilityFilter === 'all' || listing.availabilityStatus === availabilityFilter
        const matchesApproval = approvalFilter === 'all' || listing.approvalStatus === approvalFilter
        return matchesSearch && matchesType && matchesCity && matchesAvailability && matchesApproval
      })
      .sort((first, second) => {
        if (sortBy === 'rent-lowest') return first.monthlyRentNpr - second.monthlyRentNpr
        if (sortBy === 'rent-highest') return second.monthlyRentNpr - first.monthlyRentNpr
        if (sortBy === 'submitted-oldest') return first.submittedAt.localeCompare(second.submittedAt)
        return second.submittedAt.localeCompare(first.submittedAt)
      })
  }, [listings, search, typeFilter, cityFilter, availabilityFilter, approvalFilter, sortBy])

  const pageCount = Math.ceil(filteredListings.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentListings = filteredListings.slice((activePage - 1) * pageSize, activePage * pageSize)
  const modalListing = listings.find((listing) => listing.id === modal?.listingId)
  const publishedCount = listings.filter((listing) => listing.approvalStatus === 'published').length
  const pendingCount = listings.filter((listing) => listing.approvalStatus === 'pending').length
  const rejectedCount = listings.filter((listing) => listing.approvalStatus === 'rejected').length

  const stats = [
    { label: 'Total property listings', value: listings.length.toLocaleString(), caption: 'all mock listings', icon: 'listings', tone: 'teal' },
    { label: 'Published listings', value: publishedCount.toLocaleString(), caption: 'visible in preview', icon: 'verified', tone: 'blue' },
    { label: 'Pending review', value: pendingCount.toLocaleString(), caption: 'awaiting moderation', icon: 'pending', tone: 'amber' },
    { label: 'Rejected listings', value: rejectedCount.toLocaleString(), caption: 'not approved', icon: 'rejected', tone: 'rose' },
  ]

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function openModal(type, listingId) {
    setRejectionReason('')
    setModal({ type, listingId })
  }

  function confirmListingAction() {
    if (!modalListing || !['approve', 'reject', 'unpublish', 'republish'].includes(modal?.type)) return
    if (modal.type === 'reject' && !rejectionReason.trim()) return

    const nextApprovalStatus = {
      approve: 'published',
      reject: 'rejected',
      unpublish: 'unpublished',
      republish: 'published',
    }[modal.type]

    setListings((currentListings) => currentListings.map((listing) => (
      listing.id === modalListing.id
        ? {
            ...listing,
            approvalStatus: nextApprovalStatus,
            rejectionReason: modal.type === 'reject' ? rejectionReason.trim() : '',
          }
        : listing
    )))
    setModal(null)
    setRejectionReason('')
  }

  const columns = [
    {
      key: 'title',
      label: 'Property',
      render: (listing) => (
        <div className="admin-listing-property-cell">
          <img className="admin-listing-thumbnail" src={listing.images[0]} alt="" />
          <span className="admin-listing-property-copy">
            <span className="admin-listing-title">{listing.title}</span>
            <span className="admin-listing-id">{listing.id}</span>
          </span>
        </div>
      ),
    },
    { key: 'type', label: 'Property type' },
    {
      key: 'owner',
      label: 'Property owner',
      render: (listing) => (
        <span className="admin-listing-owner">
          <span className="admin-owner-avatar">{getInitials(listing.owner.name)}</span>
          {listing.owner.name}
        </span>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (listing) => <span className="admin-location-cell"><MapPin size={13} aria-hidden="true" />{listing.location}</span>,
    },
    {
      key: 'monthlyRentNpr',
      label: 'Monthly rent',
      render: (listing) => <span className="admin-listing-rent">{formatRent(listing.monthlyRentNpr)}</span>,
    },
    {
      key: 'availabilityStatus',
      label: 'Availability',
      render: (listing) => (
        <span className={`admin-listing-availability admin-listing-availability-${listing.availabilityStatus}`}>
          <span />{availabilityLabels[listing.availabilityStatus]}
        </span>
      ),
    },
    {
      key: 'approvalStatus',
      label: 'Approval status',
      render: (listing) => (
        <span className={`admin-listing-approval admin-listing-approval-${listing.approvalStatus}`}>
          <span />{approvalLabels[listing.approvalStatus]}
        </span>
      ),
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (listing) => formatDate(listing.submittedAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (listing) => (
        <div className="admin-listing-actions">
          <button className="admin-user-action-button" type="button" aria-label={`View ${listing.title} details`} title="View details" onClick={() => openModal('details', listing.id)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          {listing.approvalStatus === 'pending' && (
            <>
              <button className="admin-user-action-button admin-listing-approve-action" type="button" aria-label={`Approve ${listing.title}`} title="Approve listing" onClick={() => openModal('approve', listing.id)}>
                <CircleCheck size={16} aria-hidden="true" />
              </button>
              <button className="admin-user-action-button admin-listing-reject-action" type="button" aria-label={`Reject ${listing.title}`} title="Reject listing" onClick={() => openModal('reject', listing.id)}>
                <CircleX size={16} aria-hidden="true" />
              </button>
            </>
          )}
          {listing.approvalStatus === 'published' && (
            <button className="admin-user-action-button admin-listing-unpublish-action" type="button" aria-label={`Unpublish ${listing.title}`} title="Unpublish listing" onClick={() => openModal('unpublish', listing.id)}>
              <X size={16} aria-hidden="true" />
            </button>
          )}
          {listing.approvalStatus === 'unpublished' && (
            <button className="admin-user-action-button admin-listing-republish-action" type="button" aria-label={`Republish ${listing.title}`} title="Republish listing" onClick={() => openModal('republish', listing.id)}>
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="admin-property-listings">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Property Listings</h2>
          <p>Review and moderate rental listings submitted by property owners.</p>
        </div>
        <span className="admin-user-preview-label"><span /> Local preview only</span>
      </section>

      <section className="admin-stat-grid" aria-label="Property listing statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-panel admin-property-listing-directory">
        <div className="admin-user-directory-heading">
          <div>
            <h3>Property directory</h3>
            <p>Review mock listings and manage their publication status.</p>
          </div>
          <span className="admin-user-total">{filteredListings.length} {filteredListings.length === 1 ? 'listing' : 'listings'}</span>
        </div>

        <div className="admin-user-filters admin-property-listing-filters">
          <label className="admin-user-search">
            <Search size={17} aria-hidden="true" />
            <span className="admin-sr-only">Search by property title, location, or owner</span>
            <input
              type="search"
              value={search}
              placeholder="Search title, location, or owner..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by property type</span>
            <select value={typeFilter} onChange={(event) => updateFilters(() => setTypeFilter(event.target.value))}>
              <option value="all">All property types</option>
              {propertyTypes.map((type) => <option value={type} key={type}>{type}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by location</span>
            <select value={cityFilter} onChange={(event) => updateFilters(() => setCityFilter(event.target.value))}>
              <option value="all">All locations</option>
              {propertyCities.map((city) => <option value={city} key={city}>{city}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by availability</span>
            <select value={availabilityFilter} onChange={(event) => updateFilters(() => setAvailabilityFilter(event.target.value))}>
              <option value="all">All availability</option>
              {Object.entries(availabilityLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by approval status</span>
            <select value={approvalFilter} onChange={(event) => updateFilters(() => setApprovalFilter(event.target.value))}>
              <option value="all">All approval statuses</option>
              {Object.entries(approvalLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="admin-listing-sort">
            <ArrowUpDown size={15} aria-hidden="true" />
            <span className="admin-sr-only">Sort listings</span>
            <select value={sortBy} onChange={(event) => updateFilters(() => setSortBy(event.target.value))}>
              <option value="submitted-newest">Newest submitted</option>
              <option value="submitted-oldest">Oldest submitted</option>
              <option value="rent-lowest">Rent: low to high</option>
              <option value="rent-highest">Rent: high to low</option>
            </select>
          </label>
        </div>

        {currentListings.length > 0 ? (
          <DataTable columns={columns} rows={currentListings} rowKey="id" />
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><Search size={21} aria-hidden="true" /></span>
            <h4>No property listings found</h4>
            <p>Try a different search or adjust the selected filters.</p>
            <button className="admin-user-clear-button" type="button" onClick={() => {
              updateFilters(() => {
                setSearch('')
                setTypeFilter('all')
                setCityFilter('all')
                setAvailabilityFilter('all')
                setApprovalFilter('all')
                setSortBy('submitted-newest')
              })
            }}>
              Clear search and filters
            </button>
          </div>
        )}

        {filteredListings.length > 0 && (
          <div className="admin-user-pagination">
            <span className="admin-user-pagination-summary">
              Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredListings.length)}</strong> of <strong>{filteredListings.length}</strong> listings
            </span>
            <nav className="admin-user-pagination-controls" aria-label="Property listings pagination">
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
        <Building2 size={14} aria-hidden="true" /> Preview listings and moderation actions use local mock state only.
      </div>

      {modalListing && modal?.type === 'details' && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-listing-details-modal" role="dialog" aria-modal="true" aria-labelledby="admin-listing-details-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">PROPERTY LISTING · MOCK DATA</span>
                <h3 id="admin-listing-details-title">{modalListing.title}</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close listing details" onClick={() => setModal(null)}>
                <X size={19} />
              </button>
            </div>
            <div className="admin-listing-gallery">
              {modalListing.images.map((image, index) => (
                <img
                  className={index === 0 ? 'admin-listing-gallery-main' : 'admin-listing-gallery-secondary'}
                  key={image}
                  src={image}
                  alt={`${modalListing.title} illustration ${index + 1}`}
                />
              ))}
            </div>
            <div className="admin-listing-detail-meta">
              <span>{modalListing.id}</span>
              <span>{modalListing.type}</span>
              <span><MapPin size={13} aria-hidden="true" />{modalListing.location}</span>
            </div>
            <p className="admin-listing-description">{modalListing.description}</p>
            <div className="admin-listing-specs">
              <span><BedDouble size={16} aria-hidden="true" />{modalListing.bedrooms === 0 ? 'Studio' : `${modalListing.bedrooms} bedrooms`}</span>
              <span><Bath size={16} aria-hidden="true" />{modalListing.bathrooms} {modalListing.bathrooms === 1 ? 'bathroom' : 'bathrooms'}</span>
              <span className="admin-listing-spec-rent">{formatRent(modalListing.monthlyRentNpr)}</span>
            </div>
            <div className="admin-listing-detail-section">
              <h4>Amenities</h4>
              <div className="admin-listing-amenities">
                {modalListing.amenities.map((amenity) => <span key={amenity}>{amenity}</span>)}
              </div>
            </div>
            <div className="admin-listing-detail-section">
              <h4>Property owner</h4>
              <div className="admin-listing-owner-detail">
                <span className="admin-owner-avatar">{getInitials(modalListing.owner.name)}</span>
                <span>
                  <strong>{modalListing.owner.name}</strong>
                  <small>{modalListing.owner.email} · {modalListing.owner.phone}</small>
                </span>
                <span className={`admin-user-status admin-user-status-${modalListing.owner.accountStatus}`}>
                  <span />{modalListing.owner.accountStatus === 'active' ? 'Active' : 'Suspended'}
                </span>
              </div>
            </div>
            <div className="admin-listing-detail-section admin-listing-moderation-detail">
              <h4>Moderation</h4>
              <div>
                <span className={`admin-listing-approval admin-listing-approval-${modalListing.approvalStatus}`}><span />{approvalLabels[modalListing.approvalStatus]}</span>
                <span className={`admin-listing-availability admin-listing-availability-${modalListing.availabilityStatus}`}><span />{availabilityLabels[modalListing.availabilityStatus]}</span>
                <span>Submitted {formatDate(modalListing.submittedAt)}</span>
              </div>
              {modalListing.rejectionReason && <p className="admin-listing-rejection-reason">{modalListing.rejectionReason}</p>}
            </div>
            <div className="admin-user-modal-footer">
              <span>Illustrative mock imagery · No live listing data</span>
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setModal(null)}>Close</button>
            </div>
          </section>
        </div>
      )}

      {modalListing && ['approve', 'reject', 'unpublish', 'republish'].includes(modal?.type) && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-listing-confirm-title">
            <div className={`admin-user-confirm-icon ${modal.type === 'reject' || modal.type === 'unpublish' ? 'admin-confirm-suspend' : 'admin-confirm-reactivate'}`}>
              {modal.type === 'reject' || modal.type === 'unpublish' ? <CircleX size={21} aria-hidden="true" /> : <Check size={21} aria-hidden="true" />}
            </div>
            <h3 id="admin-listing-confirm-title">
              {modal.type === 'approve' && 'Approve this listing?'}
              {modal.type === 'reject' && 'Reject this listing?'}
              {modal.type === 'unpublish' && 'Unpublish this listing?'}
              {modal.type === 'republish' && 'Republish this listing?'}
            </h3>
            <p>
              {modal.type === 'approve' && `${modalListing.title} will be marked published in this local preview.`}
              {modal.type === 'reject' && `${modalListing.title} will be marked rejected in this local preview.`}
              {modal.type === 'unpublish' && `${modalListing.title} will be hidden from the preview until it is republished.`}
              {modal.type === 'republish' && `${modalListing.title} will be marked published again in this local preview.`}
            </p>
            {modal.type === 'reject' && (
              <label className="admin-owner-reason-field">
                <span>Reason for rejection</span>
                <textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Explain what needs to be corrected..."
                  rows={3}
                />
              </label>
            )}
            <span className="admin-user-confirm-note">This only changes fictional listing data in the current page. No public listing or platform operation will be performed.</span>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setModal(null)}>Cancel</button>
              <button
                className={`admin-button ${modal.type === 'approve' || modal.type === 'republish' ? 'admin-button-primary' : 'admin-user-confirm-danger'}`}
                type="button"
                disabled={modal.type === 'reject' && !rejectionReason.trim()}
                onClick={confirmListingAction}
              >
                {modal.type === 'approve' && 'Approve listing'}
                {modal.type === 'reject' && 'Confirm rejection'}
                {modal.type === 'unpublish' && 'Unpublish listing'}
                {modal.type === 'republish' && 'Republish listing'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default PropertyListingsPage
