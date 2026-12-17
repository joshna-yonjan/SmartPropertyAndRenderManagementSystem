import { initialMockPropertyListings } from './propertyListingsMockData.js'
import { initialMockPropertyOwners } from './propertyOwnersMockData.js'

const ownershipVerificationByListingId = {
  'PROP-2025': { status: 'approved', submittedAt: '2026-12-10', reviewedAt: '2026-12-12' },
  'PROP-2026': { status: 'rejected', submittedAt: '2026-12-09', reviewedAt: '2026-12-11', rejectionReason: 'The ownership document placeholder does not show the full property details.' },
  'PROP-2028': { status: 'rejected', submittedAt: '2026-12-08', reviewedAt: '2026-12-10', rejectionReason: 'Please provide a complete fictional ownership-document preview.' },
  'PROP-2029': { status: 'pending', submittedAt: '2026-12-07' },
  'PROP-2030': { status: 'approved', submittedAt: '2026-12-06', reviewedAt: '2026-12-08' },
  'PROP-2031': { status: 'pending', submittedAt: '2026-12-05' },
  'PROP-2034': { status: 'pending', submittedAt: '2026-12-04' },
  'PROP-2035': { status: 'pending', submittedAt: '2026-12-03' },
  'PROP-2036': { status: 'approved', submittedAt: '2026-12-02', reviewedAt: '2026-12-04' },
  'PROP-2037': { status: 'rejected', submittedAt: '2026-12-01', reviewedAt: '2026-12-03', rejectionReason: 'The submitted fictional preview is missing the owner name section.' },
  'PROP-2038': { status: 'pending', submittedAt: '2026-11-29' },
  'PROP-2039': { status: 'approved', submittedAt: '2026-11-27', reviewedAt: '2026-11-29' },
  'PROP-2041': { status: 'approved', submittedAt: '2026-11-25', reviewedAt: '2026-11-27' },
  'PROP-2042': { status: 'rejected', submittedAt: '2026-11-22', reviewedAt: '2026-11-24', rejectionReason: 'The fictional ownership document preview needs a clearer property description.' },
  'PROP-2043': { status: 'approved', submittedAt: '2026-11-20', reviewedAt: '2026-11-22' },
}

function getIdentityRequestStatus(owner) {
  if (owner.verificationStatus === 'verified') return 'approved'
  return owner.verificationStatus
}

function makeHistory(submittedAt, status, reviewedAt, message) {
  const history = [{
    id: 'submitted',
    action: 'Request submitted',
    at: submittedAt,
    actor: 'Applicant (mock)',
    message: 'Fictional verification preview submitted.',
  }]

  if (reviewedAt) {
    const action = status === 'approved' ? 'Request approved' : 'Request rejected'
    history.push({
      id: 'reviewed',
      action,
      at: reviewedAt,
      actor: 'GharKhoj Admin (mock)',
      message: message || (status === 'approved' ? 'Placeholder documents reviewed in this preview.' : ''),
    })
  }

  return history
}

const identityRequests = initialMockPropertyOwners.map((owner) => {
  const status = getIdentityRequestStatus(owner)
  const submittedAt = owner.verification.submittedAt
  const reviewedAt = owner.verification.reviewedAt
  const rejectionReason = status === 'rejected' ? owner.rejectionReason : ''

  return {
    id: `VER-ID-${owner.id}`,
    category: 'identity',
    status,
    applicant: { id: owner.id, name: owner.name, email: owner.email, location: owner.location },
    property: null,
    documentTypes: ['Identity document placeholder', 'Address proof placeholder'],
    submittedAt,
    reviewedAt,
    rejectionReason,
    additionalDocumentsMessage: '',
    history: makeHistory(submittedAt, status, reviewedAt, rejectionReason),
  }
})

const ownershipRequests = initialMockPropertyListings.map((listing) => {
  const verification = ownershipVerificationByListingId[listing.id]
  if (!verification) {
    throw new Error(`Missing ownership verification mock details for ${listing.id}`)
  }

  return {
    id: `VER-OWN-${listing.id}`,
    category: 'ownership',
    status: verification.status,
    applicant: {
      id: listing.owner.id,
      name: listing.owner.name,
      email: listing.owner.email,
      location: listing.owner.location,
    },
    property: {
      id: listing.id,
      title: listing.title,
      type: listing.type,
      location: listing.location,
      monthlyRentNpr: listing.monthlyRentNpr,
    },
    documentTypes: ['Property ownership certificate placeholder', 'Property tax receipt placeholder'],
    submittedAt: verification.submittedAt,
    reviewedAt: verification.reviewedAt || null,
    rejectionReason: verification.rejectionReason || '',
    additionalDocumentsMessage: '',
    history: makeHistory(
      verification.submittedAt,
      verification.status,
      verification.reviewedAt,
      verification.rejectionReason,
    ),
  }
})

export const initialMockVerificationRequests = [...identityRequests, ...ownershipRequests]
