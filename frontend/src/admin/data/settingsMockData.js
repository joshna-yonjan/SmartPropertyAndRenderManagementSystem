export const sections = [
  'My Profile', 'General Settings', 'Notification Settings', 'Security Settings',
  'Platform Settings', 'AI Settings', 'Activity Logs',
]

export const descriptions = [
  'Edit the fictional administrator profile. Changes last until you leave Settings.',
  'Choose the platform identity and regional defaults for this preview.',
  'Choose the events and channels you prefer. No notifications will be sent.',
  'Preview only. These controls cannot change credentials, enable two-factor authentication or end sessions.',
  'Mock preferences only. Approval workflows, access controls and verification checks remain unchanged.',
  'Simulated preferences only. No AI services are connected.',
  'Explore fictional administrative actions from the shared preview.',
]

const failure = 'AI request failure notifications'
export const switches = {
  2: [
    'New user registrations', 'New property listings', 'Pending verification requests',
    'Rental agreement updates', 'Payment disputes', 'Maintenance escalations',
    'New complaints and reports', failure, 'Email notifications', 'In-app notifications',
  ],
  3: ['Prefer two-factor authentication (preview)'],
  4: ['Require approval before publishing listings', 'Verify property owner identity', 'Verify tenant identity', 'Verify property ownership'],
  5: ['AI Legal Document Scanner', 'AI-assisted 2D/3D Property Visualisation', 'Require manual review for flagged results', failure],
}

export const choices = {
  1: {
    'Default language': ['English', 'Nepali'],
    'Default currency': ['NPR', 'USD', 'INR'],
    'Default time zone': ['Asia/Kathmandu', 'Asia/Kolkata', 'UTC'],
    'Date format': ['DD/MM/YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY'],
  },
  3: { 'Session timeout': ['30 minutes', '15 minutes', '1 hour', '2 hours'] },
  4: {
    'Default pagination size': ['10', '20', '50', '100'],
    'Maintenance escalation threshold': ['24 hours', '12 hours', '48 hours', '72 hours'],
    'Complaint review threshold': ['48 hours', '12 hours', '24 hours', '72 hours'],
  },
  5: { 'AI processing retry limit': ['2', '0', '1', '3', '4', '5'] },
}

const allowed = {
  ...Object.assign({}, ...Object.values(choices)),
  ...Object.fromEntries(Object.values(switches).flat().map(key => [key, [key !== switches[3][0], key === switches[3][0]]])),
}
export const defaults = {
  'First name': 'GharKhoj', 'Last name': 'Admin', Email: 'admin@example.test', Phone: '+977 9800000000',
  avatar: false, 'Platform name': 'GharKhoj',
  'Platform description': 'AI-enabled smart rental and property management platform',
  ...Object.fromEntries(Object.entries(allowed).map(([key, options]) => [key, options[0]])),
}

const storageKey = 'gharkhoj.admin.preview.preferences.v1'
// Only predefined options and booleans can cross the storage boundary.
function preferences(values) {
  return Object.fromEntries(Object.entries(allowed).filter(([key, options]) => options.includes(values[key])).map(([key]) => [key, values[key]]))
}

export function loadSettings() {
  try {
    return { ...defaults, ...preferences(JSON.parse(localStorage.getItem(storageKey) || '{}')) }
  } catch {
    return defaults
  }
}

export function persistSettings(values) {
  localStorage.setItem(storageKey, JSON.stringify(preferences(values)))
}

export function activityRows(records, module) {
  return records.flatMap(record => record.history.flatMap((event, index) => {
    if (!event.actor?.includes('Admin')) return []
    const time = new Date(event.at)
    return [{
      id: 'ACT-' + record.id + '-' + index, admin: 'GharKhoj Admin', module,
      action: event.action, time, day: time.toLocaleDateString('sv-SE'),
      description: event.action + ' · ' + record.id + ' · ' + (record.title || record.category),
    }]
  }))
}
