import { initialMockRentalAgreements } from './rentalAgreementsMockData.js'
import { initialMockPropertyListings } from './propertyListingsMockData.js'

export const scanner = 'Legal Document Scanner'
export const visual = 'Property Visualisation'
export const statuses = ['Completed', 'Failed', 'Processing', 'Pending']
export const reviews = ['Unflagged', 'Flagged for Review', 'Review completed']

export function createRequests() {
  const rows = []
  function add(property, date, status, agreement) {
    const index = rows.length
    const user = agreement ? agreement.tenant : property.owner
    const seconds = statuses.indexOf(status) < 2 ? 5 + index * 7 % (agreement ? 18 : 55) : null
    const error = status === 'Failed' ? (agreement ? 'Sample PDF text layer unreadable.' : 'Model renderer timed out while mapping room boundaries.') : ''
    const flagged = status === 'Completed' && index % 4 === 0
    const at = date + 'T' + (10 + index % 8) + ':15:00'
    const history = [{ at, text: 'Request submitted' }]
    if (status !== 'Pending') history.push({ at, text: 'Processing started' })
    const end = new Date(Date.parse(at) + seconds * 1000)
    if (seconds) history.push({ at: end, text: status + ' · ' + seconds + 's ' + error })
    if (flagged) history.push({ at: end, text: agreement ? 'Flagged · Check notice wording' : 'Flagged · Check room boundaries' })
    rows.push({
      id: 'AI-' + (3101 + index), feature: agreement ? scanner : visual,
      name: user.name, userId: user.id, role: agreement ? 'Tenant' : 'Property owner',
      propertyId: property.id, title: property.title, image: property.images[0],
      agreementId: agreement?.id, summary: agreement?.scanSummary, observations: agreement?.observations,
      type: agreement ? 'Sample-' + agreement.id + '.pdf' : index % 2 ? '3D property model' : '2D floor plan',
      at, seconds, status, error, history, review: flagged ? reviews[1] : reviews[0],
    })
  }
  for (const a of initialMockRentalAgreements) {
    if (a.scanStatus !== 'not-scanned') add(a.property, a.createdAt, statuses.find(s => s.toLowerCase() === a.scanStatus), a)
  }
  for (let i = 0; i < 24; i++) {
    const month = String(5 + Math.floor(i / 3)).padStart(2, '0')
    add(initialMockPropertyListings[i % initialMockPropertyListings.length], '2026-' + month + '-' + (12 + i % 3),
      i === 23 ? 'Pending' : i === 22 ? 'Processing' : i % 5 === 1 ? 'Failed' : 'Completed')
  }
  return rows
}

export function syncScan(agreement, requests) {
  const scan = requests.find(row => row.agreementId === agreement.id)
  return scan ? { ...agreement, scanStatus: scan.status.toLowerCase(), scanSummary: scan.summary, observations: scan.observations } : agreement
}
