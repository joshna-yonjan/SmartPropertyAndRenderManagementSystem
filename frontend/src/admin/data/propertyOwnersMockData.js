import { initialMockUsers } from './userManagementMockData.js'

const ownerDetailsById = {
  'USR-1047': {
    phone: '+977 98X-XXX-1047',
    location: 'Lakeside, Pokhara',
    verificationStatus: 'verified',
    verification: {
      documentType: 'Citizenship certificate',
      documentReference: 'NP-XXXX-1047',
      submittedAt: '2026-03-28',
      reviewedAt: '2026-03-30',
    },
    listings: [
      { id: 'PROP-2041', title: 'Modern studio near the lake', location: 'Lakeside, Pokhara', monthlyRentNpr: 24500, status: 'Active' },
      { id: 'PROP-2042', title: 'Sunny two-bedroom flat', location: 'Lakeside, Pokhara', monthlyRentNpr: 38000, status: 'Active' },
      { id: 'PROP-2043', title: 'Quiet room with shared garden', location: 'Sedi, Pokhara', monthlyRentNpr: 12500, status: 'Draft' },
    ],
  },
  'USR-1045': {
    phone: '+977 98X-XXX-1045',
    location: 'Patan, Lalitpur',
    verificationStatus: 'pending',
    verification: {
      documentType: 'Citizenship certificate',
      documentReference: 'NP-XXXX-1045',
      submittedAt: '2026-04-11',
      reviewedAt: null,
    },
    listings: [
      { id: 'PROP-2038', title: 'Bright one-bedroom apartment', location: 'Patan, Lalitpur', monthlyRentNpr: 27000, status: 'Pending' },
      { id: 'PROP-2039', title: 'Traditional courtyard home', location: 'Mangal Bazar, Lalitpur', monthlyRentNpr: 52000, status: 'Active' },
    ],
  },
  'USR-1042': {
    phone: '+977 98X-XXX-1042',
    location: 'Suryabinayak, Bhaktapur',
    verificationStatus: 'verified',
    verification: {
      documentType: 'Land ownership certificate',
      documentReference: 'NP-XXXX-1042',
      submittedAt: '2026-02-13',
      reviewedAt: '2026-02-15',
    },
    listings: [
      { id: 'PROP-2034', title: 'Family home with a garden', location: 'Suryabinayak, Bhaktapur', monthlyRentNpr: 48000, status: 'Active' },
      { id: 'PROP-2035', title: 'Compact flat near the bus park', location: 'Kamalbinayak, Bhaktapur', monthlyRentNpr: 22000, status: 'Active' },
      { id: 'PROP-2036', title: 'Two-bedroom upper floor', location: 'Suryabinayak, Bhaktapur', monthlyRentNpr: 31500, status: 'Active' },
      { id: 'PROP-2037', title: 'Shop space on the main road', location: 'Jagati, Bhaktapur', monthlyRentNpr: 40000, status: 'Draft' },
    ],
  },
  'USR-1038': {
    phone: '+977 98X-XXX-1038',
    location: 'Baneshwor, Kathmandu',
    verificationStatus: 'pending',
    verification: {
      documentType: 'Land ownership certificate',
      documentReference: 'NP-XXXX-1038',
      submittedAt: '2026-04-09',
      reviewedAt: null,
    },
    listings: [
      { id: 'PROP-2031', title: 'Apartment close to the city center', location: 'Baneshwor, Kathmandu', monthlyRentNpr: 34000, status: 'Pending' },
    ],
  },
  'USR-1036': {
    phone: '+977 98X-XXX-1036',
    location: 'Janakpur, Dhanusha',
    verificationStatus: 'rejected',
    verification: {
      documentType: 'Citizenship certificate',
      documentReference: 'NP-XXXX-1036',
      submittedAt: '2026-02-20',
      reviewedAt: '2026-02-22',
    },
    rejectionReason: 'The submitted ownership document was incomplete. Please provide all pages.',
    listings: [
      { id: 'PROP-2029', title: 'Two-room home near the market', location: 'Janakpur, Dhanusha', monthlyRentNpr: 18000, status: 'Draft' },
      { id: 'PROP-2030', title: 'Ground-floor family flat', location: 'Madhesh Pradesh, Janakpur', monthlyRentNpr: 24000, status: 'Draft' },
    ],
  },
  'USR-1033': {
    phone: '+977 98X-XXX-1033',
    location: 'Boudha, Kathmandu',
    verificationStatus: 'rejected',
    verification: {
      documentType: 'Citizenship certificate',
      documentReference: 'NP-XXXX-1033',
      submittedAt: '2026-03-01',
      reviewedAt: '2026-03-03',
    },
    rejectionReason: 'The name on the submitted document could not be matched to the owner profile.',
    listings: [
      { id: 'PROP-2028', title: 'Bright room in a shared home', location: 'Boudha, Kathmandu', monthlyRentNpr: 11500, status: 'Draft' },
    ],
  },
  'USR-1031': {
    phone: '+977 98X-XXX-1031',
    location: 'Budhanilkantha, Kathmandu',
    verificationStatus: 'verified',
    verification: {
      documentType: 'Land ownership certificate',
      documentReference: 'NP-XXXX-1031',
      submittedAt: '2026-02-17',
      reviewedAt: '2026-02-19',
    },
    listings: [
      { id: 'PROP-2025', title: 'Quiet two-bedroom home', location: 'Budhanilkantha, Kathmandu', monthlyRentNpr: 36000, status: 'Active' },
      { id: 'PROP-2026', title: 'Garden-level studio', location: 'Budhanilkantha, Kathmandu', monthlyRentNpr: 19000, status: 'Active' },
    ],
  },
}

export const initialMockPropertyOwners = initialMockUsers
  .filter((user) => user.role === 'property-owner')
  .map((user) => {
    const ownerDetails = ownerDetailsById[user.id]
    if (!ownerDetails) {
      throw new Error(`Missing property owner mock details for ${user.id}`)
    }

    return { ...user, ...ownerDetails }
  })
