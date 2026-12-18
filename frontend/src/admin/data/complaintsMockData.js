import { initialMockMaintenanceRequests } from './maintenanceManagementMockData.js'
import { initialMockPayments } from './paymentManagementMockData.js'
import { initialMockRentalAgreements } from './rentalAgreementsMockData.js'
import { initialMockViewings } from './viewingManagementMockData.js'

export const categories = [
  'Misleading or fake property listing', 'Payment dispute', 'Security deposit dispute',
  'Rental agreement dispute', 'Unresolved maintenance', 'Viewing appointment issue',
  'Inappropriate behaviour', 'Account impersonation', 'Platform technical issue', 'Other',
]
export const priorities = ['Low', 'Medium', 'High', 'Urgent']
export const statuses = ['Open', 'Under Review', 'Awaiting Response', 'Escalated', 'Resolved', 'Dismissed']

const sources = new Map([
  ...initialMockRentalAgreements, ...initialMockViewings, ...initialMockMaintenanceRequests, ...initialMockPayments,
].map(record => [record.transactionId || record.id, record]))

const deposit = initialMockPayments.find(payment => payment.type === 'security-deposit')
const seeds = [
  ['VIEW-2026-001', 'listing', 'tenant', 0, 'Urgent', 'Open', 0, 'Different rent advertised',
    'The reporter says the rent quoted before the viewing exceeds the advertised monthly rent. They ask for the price to be checked.', 'Saved advert shows a lower monthly rate than the quoted total.'],
  ['VIEW-2026-002', 'account', 'owner', 7, 'High', 'Under Review', 1, 'Possible duplicate profile',
    'The owner reports two profiles using the same display name for one appointment. They are unsure which profile made the booking.', 'Two matching display names appear in the booking transcript.', 'Compare booking references before attributing either profile.'],
  ['PAY-2026-0002', 'complaint', 'tenant', 1, 'Medium', 'Awaiting Response', 2, 'Rent still marked overdue',
    'The tenant reports making a transfer and asks for the outstanding balance to be checked against the receipt.', 'Receipt excerpt shows a pending transfer.', 'Requested a redacted confirmation of settlement.'],
  ['VIEW-2026-004', 'complaint', 'owner', 5, 'Low', 'Resolved', 3, 'Conflicting appointment times',
    'The owner describes seeing two appointment times after a viewing was moved. They request confirmation of the current slot.', 'Calendar excerpt contains an original and a revised slot.', 'The rescheduling history identifies the revised slot.'],
  ['AGR-2026-003', 'complaint', 'tenant', 3, 'Medium', 'Open', 4, 'Notice period differs',
    'The tenant says the proposed agreement contains a longer notice period than discussed and requests clarification before signing.', 'Draft excerpt refers to a two-month notice period.'],
  ['VIEW-2026-005', 'listing', 'tenant', 0, 'High', 'Under Review', 5, 'Parking availability questioned',
    'The visitor reports that the parking space shown in an advert may be shared. They ask whether exclusive use is included.', 'Advert excerpt describes on-site parking without specifying exclusive use.', 'Check the wording against the property description.'],
  ['PAY-2026-0007', 'complaint', 'owner', 8, 'Low', 'Dismissed', 6, 'Receipt preview unavailable',
    'The owner says a receipt preview appeared blank after payment and asks for the issue to be investigated.', 'Screenshot excerpt shows a loading indicator.', 'The preview loaded on retry. No persistent error could be reproduced.'],
  ['MNT-2026-002', 'complaint', 'tenant', 4, 'Urgent', 'Escalated', 8, 'Socket repair still pending',
    'The tenant reports that the socket remains loose and asks for an update on the repair visit.', 'Repair log excerpt lists an inspection with no completion entry.', 'Potential safety issue requires priority follow-up.'],
  [deposit.transactionId, 'complaint', 'tenant', 2, 'High', 'Open', 9, 'Deposit amount questioned',
    'The tenant asks whether a separate cleaning fee was included in the recorded security deposit.', 'Deposit receipt excerpt lists one combined total.'],
  ['AGR-2026-006', 'complaint', 'owner', 9, 'Low', 'Resolved', 11, 'Key handover confirmation',
    'The owner reports a missing handover acknowledgment after the tenancy ended.', 'Handover checklist includes a key return entry.', 'The return entry was located in the checklist.'],
  ['AGR-2026-001', 'account', 'tenant', 6, 'High', 'Open', 13, 'Repeated unwanted contact',
    'The tenant alleges repeated contact outside agreed hours and requests a review of the owner account.', 'Redacted conversation excerpt shows three late evening timestamps.'],
]

export function createComplaints() {
  const now = Date.now()
  return seeds.map(([sourceId, kind, reporter, category, priority, status, days, title, description, evidence, note], index) => {
    const source = sources.get(sourceId)
    const submitted = now - days * 86400000
    const history = [{ at: submitted, actor: 'Reporter', action: 'Submitted' }]
    if (note) {
      history.push({ at: submitted + 3600000, actor: 'Admin', action: 'Under Review' })
      history.push({ at: submitted + 7200000, actor: 'Admin', action: status === 'Under Review' ? 'Investigation note' : status, note })
    }
    return {
      id: 'CR-' + (1001 + index), kind, reporter, source, sourceId, category: categories[category],
      priority, status, submitted, title, description, evidence, history,
      investigated: Boolean(note), documented: status === 'Under Review',
    }
  })
}
