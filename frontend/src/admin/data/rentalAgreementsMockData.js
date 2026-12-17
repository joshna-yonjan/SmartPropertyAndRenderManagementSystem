import { initialMockPropertyListings } from './propertyListingsMockData.js'
import { initialMockUsers } from './userManagementMockData.js'

const agreementRecords = [
  {
    id: 'AGR-2026-001',
    propertyId: 'PROP-2042',
    tenantId: 'USR-1048',
    status: 'active',
    startDate: '2026-03-01',
    endDate: '2027-02-28',
    createdAt: '2026-02-18',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'accepted',
    scanStatus: 'completed',
    scanSummary: 'The simulated scan detected rent and maintenance language, but deposit-return and notice wording may need closer review.',
    observations: [
      { clause: 'Security deposit', result: 'Return conditions may not be clearly stated.', status: 'potentially-missing' },
      { clause: 'Notice period', result: 'A notice period may be present; its duration needs human confirmation.', status: 'review' },
      { clause: 'Maintenance responsibilities', result: 'A maintenance section was detected in the fictional sample.', status: 'detected' },
      { clause: 'Rent payments', result: 'A monthly payment schedule was detected in the fictional sample.', status: 'detected' },
    ],
  },
  {
    id: 'AGR-2026-002',
    propertyId: 'PROP-2035',
    tenantId: 'USR-1046',
    status: 'active',
    startDate: '2026-02-01',
    endDate: '2027-01-10',
    createdAt: '2026-01-20',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'accepted',
    scanStatus: 'completed',
    scanSummary: 'The simulated scan found possible rent-payment and deposit references; maintenance and notice clauses need human confirmation.',
    observations: [
      { clause: 'Security deposit', result: 'A deposit amount appears in the fictional sample; return terms may be unclear.', status: 'review' },
      { clause: 'Notice period', result: 'No clear notice-period phrase was detected in the fictional sample.', status: 'potentially-missing' },
      { clause: 'Maintenance responsibilities', result: 'Responsibilities may not be clearly assigned.', status: 'potentially-missing' },
      { clause: 'Rent payments', result: 'A recurring monthly amount was detected in the fictional sample.', status: 'detected' },
    ],
  },
  {
    id: 'AGR-2026-003',
    propertyId: 'PROP-2041',
    tenantId: 'USR-1043',
    status: 'pending-acceptance',
    startDate: '2027-01-01',
    endDate: '2027-12-31',
    createdAt: '2026-12-12',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'pending',
    scanStatus: 'processing',
    scanSummary: 'Simulated scan processing. No real AI service or document processing is connected.',
  },
  {
    id: 'AGR-2026-004',
    propertyId: 'PROP-2034',
    tenantId: 'USR-1041',
    status: 'pending-acceptance',
    startDate: '2027-02-01',
    endDate: '2028-01-31',
    createdAt: '2026-12-11',
    tenantAcceptance: 'pending',
    ownerAcceptance: 'accepted',
    scanStatus: 'not-scanned',
    scanSummary: 'This fictional agreement has not been scanned.',
  },
  {
    id: 'AGR-2026-005',
    propertyId: 'PROP-2026',
    tenantId: 'USR-1039',
    status: 'pending-acceptance',
    startDate: '2027-01-15',
    endDate: '2028-01-14',
    createdAt: '2026-12-10',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'pending',
    scanStatus: 'failed',
    scanSummary: 'The simulated scan failed to complete. No document was processed; manual review is recommended.',
  },
  {
    id: 'AGR-2026-006',
    propertyId: 'PROP-2025',
    tenantId: 'USR-1037',
    status: 'expired',
    startDate: '2025-12-01',
    endDate: '2026-11-30',
    createdAt: '2025-11-20',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'accepted',
    scanStatus: 'completed',
    scanSummary: 'The simulated scan found possible omissions in security-deposit, notice, and maintenance wording.',
    observations: [
      { clause: 'Security deposit', result: 'Return timeline may be missing from the fictional sample.', status: 'potentially-missing' },
      { clause: 'Notice period', result: 'A notice clause may be present but the duration is unclear.', status: 'review' },
      { clause: 'Maintenance responsibilities', result: 'No clear allocation of repair duties was detected.', status: 'potentially-missing' },
      { clause: 'Rent payments', result: 'A monthly rent amount was detected in the fictional sample.', status: 'detected' },
    ],
  },
  {
    id: 'AGR-2026-007',
    propertyId: 'PROP-2036',
    tenantId: 'USR-1035',
    status: 'expired',
    startDate: '2025-10-01',
    endDate: '2026-09-30',
    createdAt: '2025-09-20',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'accepted',
    scanStatus: 'not-scanned',
    scanSummary: 'This fictional agreement has not been scanned.',
  },
  {
    id: 'AGR-2026-008',
    propertyId: 'PROP-2043',
    tenantId: 'USR-1034',
    status: 'terminated',
    startDate: '2025-01-01',
    endDate: '2025-12-31',
    createdAt: '2024-12-18',
    terminatedAt: '2025-10-15',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'accepted',
    scanStatus: 'completed',
    scanSummary: 'The simulated scan found a possible gap in maintenance responsibilities and unclear notice wording.',
    observations: [
      { clause: 'Security deposit', result: 'A deposit reference was detected; return conditions need human confirmation.', status: 'review' },
      { clause: 'Notice period', result: 'No clear notice-period phrase was detected in the fictional sample.', status: 'potentially-missing' },
      { clause: 'Maintenance responsibilities', result: 'Responsibilities may not be clearly assigned.', status: 'potentially-missing' },
      { clause: 'Rent payments', result: 'Monthly payment language was detected in the fictional sample.', status: 'detected' },
    ],
  },
  {
    id: 'AGR-2026-009',
    propertyId: 'PROP-2038',
    tenantId: 'USR-1032',
    status: 'terminated',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    createdAt: '2025-12-20',
    terminatedAt: '2026-08-20',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'accepted',
    scanStatus: 'failed',
    scanSummary: 'The simulated scan failed to complete. No document was processed; manual review is recommended.',
  },
  {
    id: 'AGR-2026-010',
    propertyId: 'PROP-2036',
    tenantId: 'USR-1030',
    status: 'terminated',
    startDate: '2026-10-01',
    endDate: '2027-09-30',
    createdAt: '2026-01-21',
    terminatedAt: '2026-11-05',
    tenantAcceptance: 'accepted',
    ownerAcceptance: 'accepted',
    scanStatus: 'processing',
    scanSummary: 'Simulated scan processing. No real AI service or document processing is connected.',
  },
]

const listingsById = new Map(initialMockPropertyListings.map((listing) => [listing.id, listing]))
const tenantsById = new Map(initialMockUsers
  .filter((user) => user.role === 'tenant')
  .map((tenant) => [tenant.id, tenant]))

function offsetDate(date, days) {
  const timestamp = new Date(`${date}T00:00:00Z`)
  timestamp.setUTCDate(timestamp.getUTCDate() + days)
  return timestamp.toISOString().slice(0, 10)
}

function buildHistory(record) {
  const events = [
    {
      id: 'created',
      action: 'Agreement draft created',
      at: record.createdAt,
      actor: 'GharKhoj mock system',
      message: 'Fictional agreement record created for preview.',
    },
  ]

  if (record.tenantAcceptance === 'accepted') {
    events.push({
      id: 'tenant-accepted',
      action: 'Tenant accepted agreement',
      at: offsetDate(record.createdAt, 1),
      actor: 'Tenant (mock)',
      message: '',
    })
  }
  if (record.ownerAcceptance === 'accepted') {
    events.push({
      id: 'owner-accepted',
      action: 'Property owner accepted agreement',
      at: offsetDate(record.createdAt, 2),
      actor: 'Property owner (mock)',
      message: '',
    })
  }
  if (record.status === 'active') {
    events.push({
      id: 'started',
      action: 'Rental period started',
      at: record.startDate,
      actor: 'GharKhoj mock system',
      message: '',
    })
  }
  if (record.status === 'expired') {
    events.push({
      id: 'expired',
      action: 'Agreement expired',
      at: record.endDate,
      actor: 'GharKhoj mock system',
      message: '',
    })
  }
  if (record.status === 'terminated') {
    events.push({
      id: 'terminated',
      action: 'Agreement termination recorded',
      at: record.terminatedAt,
      actor: 'GharKhoj mock system',
      message: 'Historical mock event; signed terms were not changed.',
    })
  }

  return events.sort((first, second) => first.at.localeCompare(second.at))
}

export const initialMockRentalAgreements = agreementRecords.map((record) => {
  const property = listingsById.get(record.propertyId)
  const tenant = tenantsById.get(record.tenantId)
  if (!property) throw new Error(`Missing property listing for rental agreement ${record.id}`)
  if (!tenant) throw new Error(`Missing tenant for rental agreement ${record.id}`)

  return {
    ...record,
    property,
    tenant,
    owner: property.owner,
    monthlyRentNpr: property.monthlyRentNpr,
    securityDepositNpr: property.monthlyRentNpr * 2,
    manualReview: null,
    history: buildHistory(record),
  }
})
