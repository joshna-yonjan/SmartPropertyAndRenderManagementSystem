import { initialMockPropertyListings } from './propertyListingsMockData.js'
import { initialMockUsers } from './userManagementMockData.js'

const viewingScenarios = [
  { propertyId: 'PROP-2041', tenantId: 'USR-1048', status: 'pending', requestedOffset: 1, requestedAtOffset: 5, requestedHour: 10 },
  { propertyId: 'PROP-2034', tenantId: 'USR-1046', status: 'confirmed', requestedOffset: 1, requestedAtOffset: 4, hour: 9, minute: 30 },
  { propertyId: 'PROP-2036', tenantId: 'USR-1043', status: 'confirmed', requestedOffset: 2, requestedAtOffset: 4, hour: 14, minute: 15 },
  { propertyId: 'PROP-2025', tenantId: 'USR-1041', status: 'rescheduled', requestedOffset: 3, confirmedOffset: 5, requestedAtOffset: 7, hour: 11, minute: 0 },
  { propertyId: 'PROP-2026', tenantId: 'USR-1039', status: 'completed', requestedOffset: -2, requestedAtOffset: 9, hour: 10, minute: 30 },
  { propertyId: 'PROP-2041', tenantId: 'USR-1037', status: 'cancelled', requestedOffset: 4, requestedAtOffset: 6, hour: 13, minute: 0 },
  { propertyId: 'PROP-2034', tenantId: 'USR-1035', status: 'no-show', requestedOffset: -4, requestedAtOffset: 10, hour: 15, minute: 30 },
  { propertyId: 'PROP-2036', tenantId: 'USR-1034', status: 'rejected', requestedOffset: 6, requestedAtOffset: 3, requestedHour: 12 },
  { propertyId: 'PROP-2025', tenantId: 'USR-1032', status: 'confirmed', requestedOffset: 7, requestedAtOffset: 3, hour: 16, minute: 0 },
  { propertyId: 'PROP-2026', tenantId: 'USR-1030', status: 'pending', requestedOffset: 8, requestedAtOffset: 2, requestedHour: 9 },
  { propertyId: 'PROP-2041', tenantId: 'USR-1048', status: 'completed', requestedOffset: -10, requestedAtOffset: 15, hour: 11, minute: 0 },
  { propertyId: 'PROP-2034', tenantId: 'USR-1046', status: 'confirmed', requestedOffset: 12, requestedAtOffset: 2, hour: 10, minute: 45 },
  { propertyId: 'PROP-2036', tenantId: 'USR-1043', status: 'cancelled', requestedOffset: -1, requestedAtOffset: 8, hour: 13, minute: 30 },
  { propertyId: 'PROP-2025', tenantId: 'USR-1041', status: 'rescheduled', requestedOffset: 16, confirmedOffset: 19, requestedAtOffset: 2, hour: 15, minute: 0 },
  { propertyId: 'PROP-2026', tenantId: 'USR-1039', status: 'confirmed', requestedOffset: 32, requestedAtOffset: 2, hour: 10, minute: 0 },
  { propertyId: 'PROP-2041', tenantId: 'USR-1037', status: 'confirmed', requestedOffset: -34, requestedAtOffset: 42, hour: 9, minute: 0 },
  { propertyId: 'PROP-2034', tenantId: 'USR-1035', status: 'pending', requestedOffset: 40, requestedAtOffset: 1, requestedHour: 14 },
]

const propertyById = new Map(initialMockPropertyListings.map((property) => [property.id, property]))
const tenantsById = new Map(initialMockUsers
  .filter((user) => user.role === 'tenant')
  .map((tenant) => [tenant.id, tenant]))

function getNepalDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${value.year}-${value.month}-${value.day}`
}

function addDays(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function createNepalDateTime(dateKey, hour, minute = 0) {
  const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:45`
  return new Date(`${dateKey}T${time}`).toISOString()
}

function buildHistory(viewing, scenario, today) {
  const history = [{
    id: `${viewing.id}-requested`,
    action: 'Viewing request received',
    at: viewing.requestedAt,
    actor: viewing.tenant.name,
    message: `Requested a viewing for ${viewing.property.title}.`,
  }]

  if (viewing.appointmentAt) {
    history.push({
      id: `${viewing.id}-scheduled`,
      action: 'Appointment time recorded',
      at: scenario.status === 'rescheduled'
        ? createNepalDateTime(addDays(today, -3), 10, 0)
        : viewing.requestedAt,
      actor: viewing.owner.name,
      message: 'Fictional appointment details for monitoring; no notification was sent.',
    })
  }
  if (viewing.reschedulingHistory.length > 0) {
    viewing.reschedulingHistory.forEach((entry, index) => {
      history.push({
        id: `${viewing.id}-rescheduled-${index + 1}`,
        action: 'Appointment rescheduled',
        at: entry.changedAt,
        actor: entry.changedBy,
        message: entry.reason,
      })
    })
  }
  if (scenario.status === 'completed') {
    history.push({
      id: `${viewing.id}-completed`,
      action: 'Viewing completed',
      at: viewing.appointmentAt,
      actor: 'GharKhoj mock system',
      message: 'Fictional appointment completion record.',
    })
  }
  if (scenario.status === 'cancelled') {
    const appointmentDate = getNepalDateKey(new Date(viewing.appointmentAt))
    const cancelledDate = appointmentDate >= today ? addDays(today, -1) : addDays(appointmentDate, -1)
    history.push({
      id: `${viewing.id}-cancelled`,
      action: 'Appointment cancelled',
      at: createNepalDateTime(cancelledDate, 16, 0),
      actor: viewing.tenant.name,
      message: viewing.cancellationReason,
    })
  }
  if (scenario.status === 'no-show') {
    history.push({
      id: `${viewing.id}-no-show`,
      action: 'No-show recorded',
      at: createNepalDateTime(addDays(today, -4), 16, 0),
      actor: viewing.owner.name,
      message: 'Fictional attendance status; no message or notification was sent.',
    })
  }
  if (scenario.status === 'rejected') {
    history.push({
      id: `${viewing.id}-rejected`,
      action: 'Viewing request declined',
      at: createNepalDateTime(addDays(today, -1), 11, 0),
      actor: viewing.owner.name,
      message: viewing.rejectionReason,
    })
  }

  return history.sort((first, second) => first.at.localeCompare(second.at))
}

const today = getNepalDateKey()

export const initialMockViewings = viewingScenarios.map((scenario, index) => {
  const property = propertyById.get(scenario.propertyId)
  const tenant = tenantsById.get(scenario.tenantId)

  if (!property) throw new Error(`Missing property listing for viewing request ${index + 1}`)
  if (!tenant) throw new Error(`Missing tenant for viewing request ${index + 1}`)

  const id = `VIEW-${today.slice(0, 4)}-${String(index + 1).padStart(3, '0')}`
  const requestedAt = createNepalDateTime(addDays(today, -scenario.requestedAtOffset), 9 + (index % 7), (index % 4) * 15)
  const requestedViewingAt = createNepalDateTime(
    addDays(today, scenario.requestedOffset),
    scenario.requestedHour ?? scenario.hour ?? 10,
    scenario.minute ?? 0,
  )
  const confirmedOffset = scenario.confirmedOffset ?? scenario.requestedOffset
  const appointmentAt = ['pending', 'rejected'].includes(scenario.status)
    ? null
    : createNepalDateTime(
        addDays(today, confirmedOffset),
        scenario.hour ?? scenario.requestedHour ?? 10,
        scenario.minute ?? 0,
      )
  const reschedulingHistory = scenario.status === 'rescheduled'
    ? [{
        from: createNepalDateTime(addDays(today, scenario.requestedOffset), scenario.hour, scenario.minute),
        to: appointmentAt,
        changedAt: createNepalDateTime(addDays(today, -1), 15, 0),
        changedBy: tenant.name,
        reason: 'Tenant requested a new time due to a schedule conflict.',
      }]
    : []

  const viewing = {
    id,
    property,
    tenant,
    owner: property.owner,
    requestedAt,
    requestedViewingAt,
    appointmentAt,
    status: scenario.status,
    cancellationReason: scenario.status === 'cancelled'
      ? 'Tenant could not attend at the requested time; appointment cancelled before the visit.'
      : null,
    rejectionReason: scenario.status === 'rejected'
      ? 'The property owner was unavailable for the requested viewing time.'
      : null,
    reschedulingHistory,
    manualReview: null,
    adminNotes: [],
  }

  return {
    ...viewing,
    history: buildHistory(viewing, scenario, today),
  }
})
