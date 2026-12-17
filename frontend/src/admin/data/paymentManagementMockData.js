import { initialMockRentalAgreements } from './rentalAgreementsMockData.js'

const paymentMethods = ['Bank transfer', 'Cash', 'eSewa', 'Khalti']

function toDateString(date) {
  return date.toISOString().slice(0, 10)
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return toDateString(date)
}

function getToday() {
  return toDateString(new Date())
}

function getRecentMonths(count) {
  const today = new Date()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(today.getFullYear(), today.getMonth() - count + index + 1, 1))
    return toDateString(date).slice(0, 7)
  })
}

function getPaymentStatus(record, today) {
  if (record.refundedAt) return 'refunded'
  if (record.amountPaidNpr >= record.amountNpr) return 'paid'
  if (record.dueDate < today) return 'overdue'
  if (record.attemptStatus === 'failed') return 'failed'
  return 'pending'
}

function createHistory(record, status, today) {
  const history = [{
    id: `${record.transactionId}-created`,
    action: 'Payment record created',
    at: record.createdAt,
    actor: 'GharKhoj mock system',
    message: 'Fictional transaction record created for preview.',
  }]

  if (record.amountPaidNpr > 0) {
    history.push({
      id: `${record.transactionId}-received`,
      action: record.amountPaidNpr === record.amountNpr ? 'Payment received' : 'Partial payment received',
      at: record.actualPaymentDate,
      actor: 'Payment record (mock)',
      message: `Recorded amount: NPR ${record.amountPaidNpr.toLocaleString('en-IN')}.`,
    })
  }
  if (record.attemptStatus === 'failed') {
    history.push({
      id: `${record.transactionId}-failed`,
      action: 'Payment attempt failed',
      at: record.attemptDate,
      actor: 'Payment record (mock)',
      message: 'Fictional payment method label only; no gateway was contacted.',
    })
  }
  if (status === 'overdue') {
    history.push({
      id: `${record.transactionId}-overdue`,
      action: 'Payment became overdue',
      at: addDays(record.dueDate, 1),
      actor: 'GharKhoj mock system',
      message: 'Outstanding balance remained after the due date.',
    })
  }
  if (record.refundedAt) {
    history.push({
      id: `${record.transactionId}-refunded`,
      action: 'Refund recorded',
      at: record.refundedAt,
      actor: 'Payment record (mock)',
      message: 'Fictional refund status; no money was transferred.',
    })
  }

  return history
    .filter((event) => event.at && event.at <= today)
    .sort((first, second) => first.at.localeCompare(second.at))
}

function createPaymentRecord(seed, index, today) {
  const transactionId = `PAY-${today.slice(0, 4)}-${String(index + 1).padStart(4, '0')}`
  const record = {
    ...seed,
    transactionId,
    paymentMethod: seed.paymentMethod || paymentMethods[index % paymentMethods.length],
    manualReview: null,
    reviewNotes: [],
  }
  const status = getPaymentStatus(record, today)

  return {
    ...record,
    status,
    outstandingBalanceNpr: status === 'refunded'
      ? 0
      : Math.max(record.amountNpr - record.amountPaidNpr, 0),
    history: createHistory(record, status, today),
  }
}

function createRentPaymentSeeds(today) {
  const months = getRecentMonths(6)
  const seeds = []
  let sequence = 0

  initialMockRentalAgreements.forEach((agreement) => {
    const agreementEnd = agreement.terminatedAt && agreement.terminatedAt < agreement.endDate
      ? agreement.terminatedAt
      : agreement.endDate

    months.forEach((month) => {
      const currentMonth = month === today.slice(0, 7)
      const dueDate = `${month}-${currentMonth && sequence % 3 === 0 ? '25' : '05'}`
      if (dueDate < agreement.startDate || dueDate > agreementEnd) return

      const amountNpr = agreement.monthlyRentNpr
      const scenario = sequence % 10
      const isPaid = [0, 3, 6, 9].includes(scenario)
      const isPartial = [2, 8].includes(scenario)
      const isFailed = scenario === 4
      const isRefunded = scenario === 5
      const amountPaidNpr = isPaid || isRefunded
        ? amountNpr
        : isPartial
          ? Math.floor(amountNpr / 2)
          : 0
      const actualPaymentDate = amountPaidNpr > 0
        ? (dueDate > today ? today : addDays(dueDate, scenario % 2))
        : null
      const refundedAt = isRefunded
        ? (addDays(actualPaymentDate, 3) > today ? today : addDays(actualPaymentDate, 3))
        : null

      seeds.push({
        agreementId: agreement.id,
        tenant: agreement.tenant,
        owner: agreement.owner,
        property: agreement.property,
        type: 'monthly-rent',
        amountNpr,
        amountPaidNpr,
        dueDate,
        actualPaymentDate,
        attemptDate: isFailed ? (dueDate > today ? today : dueDate) : null,
        attemptStatus: isFailed ? 'failed' : null,
        refundedAt,
        createdAt: addDays(dueDate, -7) > today ? today : addDays(dueDate, -7),
        memo: `${new Date(`${month}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} monthly rent`,
      })
      sequence += 1
    })
  })

  return seeds
}

function createDepositSeeds(today) {
  return initialMockRentalAgreements.map((agreement) => {
    const dueDate = addDays(agreement.startDate, -7)
    const refunded = agreement.status === 'expired' || agreement.status === 'terminated'
    const paid = !refunded && agreement.status !== 'pending-acceptance'
    const actualPaymentDate = paid || refunded ? addDays(agreement.startDate, -7) : null
    const refundDate = refunded
      ? agreement.terminatedAt || addDays(agreement.endDate, 7)
      : null

    return {
      agreementId: agreement.id,
      tenant: agreement.tenant,
      owner: agreement.owner,
      property: agreement.property,
      type: 'security-deposit',
      amountNpr: agreement.securityDepositNpr,
      amountPaidNpr: paid || refunded ? agreement.securityDepositNpr : 0,
      dueDate,
      actualPaymentDate: actualPaymentDate && actualPaymentDate <= today ? actualPaymentDate : null,
      attemptDate: null,
      attemptStatus: null,
      refundedAt: refundDate && refundDate <= today ? refundDate : null,
      createdAt: agreement.createdAt < dueDate ? agreement.createdAt : addDays(dueDate, -7),
      memo: 'Security deposit associated with rental agreement',
    }
  })
}

function createOtherChargeSeeds(today) {
  const charges = [
    { agreementIndex: 0, daysUntilDue: -18, amountNpr: 2400, amountPaidNpr: 2400, memo: 'Water and utility reimbursement' },
    { agreementIndex: 1, daysUntilDue: -5, amountNpr: 1800, amountPaidNpr: 0, memo: 'Shared-area maintenance charge' },
    { agreementIndex: 0, daysUntilDue: 4, amountNpr: 1250, amountPaidNpr: 0, attemptStatus: 'failed', memo: 'Fictional cleaning charge' },
    { agreementIndex: 8, daysUntilDue: -10, amountNpr: 3500, amountPaidNpr: 1750, memo: 'Fictional maintenance charge' },
    { agreementIndex: 6, daysUntilDue: -40, amountNpr: 1200, amountPaidNpr: 1200, refunded: true, memo: 'Duplicate utility charge · refunded' },
    { agreementIndex: 1, daysUntilDue: 10, amountNpr: 900, amountPaidNpr: 0, memo: 'Shared-area service charge' },
  ]

  return charges.map((charge, index) => {
    const agreement = initialMockRentalAgreements[charge.agreementIndex]
    const dueDate = addDays(today, charge.daysUntilDue)
    const actualPaymentDate = charge.amountPaidNpr > 0
      ? (dueDate > today ? today : addDays(dueDate, 1))
      : null

    return {
      agreementId: agreement.id,
      tenant: agreement.tenant,
      owner: agreement.owner,
      property: agreement.property,
      type: 'other-charge',
      amountNpr: charge.amountNpr,
      amountPaidNpr: charge.amountPaidNpr,
      dueDate,
      actualPaymentDate,
      attemptDate: charge.attemptStatus === 'failed' ? today : null,
      attemptStatus: charge.attemptStatus || null,
      refundedAt: charge.refunded
        ? (actualPaymentDate > today ? today : addDays(actualPaymentDate, 2))
        : null,
      createdAt: addDays(dueDate, -7) > today ? today : addDays(dueDate, -7),
      memo: charge.memo,
      paymentMethod: paymentMethods[(index + 1) % paymentMethods.length],
    }
  })
}

const today = getToday()
const paymentSeeds = [
  ...createRentPaymentSeeds(today),
  ...createDepositSeeds(today),
  ...createOtherChargeSeeds(today),
]

export const initialMockPayments = paymentSeeds.map((seed, index) => createPaymentRecord(seed, index, today))

export const paymentTypeLabels = {
  'monthly-rent': 'Monthly rent',
  'security-deposit': 'Security deposit',
  'other-charge': 'Other rental charges',
}

export const paymentStatusLabels = {
  paid: 'Paid',
  pending: 'Pending',
  overdue: 'Overdue',
  failed: 'Failed',
  refunded: 'Refunded',
}

export const paymentMethodOptions = paymentMethods

export function getRecentPaymentMonths(count = 12) {
  return getRecentMonths(count).reverse()
}
