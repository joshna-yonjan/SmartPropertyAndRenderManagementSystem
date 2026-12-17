import apartmentImage from '../assets/property-apartment.svg'
import commercialImage from '../assets/property-commercial.svg'
import houseImage from '../assets/property-house.svg'
import interiorImage from '../assets/property-interior.svg'
import roomImage from '../assets/property-room.svg'
import studioImage from '../assets/property-studio.svg'
import { initialMockPropertyOwners } from './propertyOwnersMockData.js'

const listingDetailsById = {
  'PROP-2041': {
    type: 'Studio apartment',
    availabilityStatus: 'available',
    approvalStatus: 'published',
    submittedAt: '2026-03-28',
    bedrooms: 0,
    bathrooms: 1,
    description: 'A bright, furnished studio a short walk from Phewa Lake, with a compact kitchen and a quiet balcony overlooking the neighborhood.',
    amenities: ['Furnished', 'Kitchenette', 'Balcony', 'Wi-Fi ready'],
    images: [studioImage, interiorImage],
  },
  'PROP-2042': {
    type: 'Apartment',
    availabilityStatus: 'rented',
    approvalStatus: 'published',
    submittedAt: '2026-03-26',
    bedrooms: 2,
    bathrooms: 1,
    description: 'A sunny two-bedroom flat in Lakeside with a separate living room, cross ventilation, and convenient access to local shops.',
    amenities: ['Balcony', 'Hot water', 'Parking', 'Natural light'],
    images: [apartmentImage, interiorImage],
  },
  'PROP-2043': {
    type: 'Room',
    availabilityStatus: 'available',
    approvalStatus: 'pending',
    submittedAt: '2026-04-08',
    bedrooms: 1,
    bathrooms: 1,
    description: 'A private room in a shared home near Sedi, with access to a leafy garden and shared kitchen.',
    amenities: ['Shared kitchen', 'Garden access', 'Water supply'],
    images: [roomImage, interiorImage],
  },
  'PROP-2038': {
    type: 'Apartment',
    availabilityStatus: 'available',
    approvalStatus: 'pending',
    submittedAt: '2026-04-11',
    bedrooms: 1,
    bathrooms: 1,
    description: 'A bright one-bedroom apartment in Patan with a practical floor plan and easy access to local markets and public transport.',
    amenities: ['Water supply', 'Balcony', 'Solar backup'],
    images: [apartmentImage, interiorImage],
  },
  'PROP-2039': {
    type: 'House',
    availabilityStatus: 'rented',
    approvalStatus: 'pending',
    submittedAt: '2026-04-10',
    bedrooms: 3,
    bathrooms: 2,
    description: 'A traditional courtyard home near Mangal Bazar with three bedrooms, a shared courtyard, and distinctive local details.',
    amenities: ['Courtyard', 'Storage', 'Water tank', 'Family friendly'],
    images: [houseImage, interiorImage],
  },
  'PROP-2034': {
    type: 'House',
    availabilityStatus: 'available',
    approvalStatus: 'published',
    submittedAt: '2026-02-13',
    bedrooms: 3,
    bathrooms: 2,
    description: 'A family home in Suryabinayak with a private garden, a spacious kitchen, and a quiet residential setting.',
    amenities: ['Private garden', 'Parking', 'Water tank', 'Pet friendly'],
    images: [houseImage, interiorImage],
  },
  'PROP-2035': {
    type: 'Apartment',
    availabilityStatus: 'rented',
    approvalStatus: 'published',
    submittedAt: '2026-02-12',
    bedrooms: 1,
    bathrooms: 1,
    description: 'A compact apartment close to Bhaktapur bus park, with a bright living area and convenient access to daily essentials.',
    amenities: ['Near public transport', 'Water supply', 'Laundry area'],
    images: [apartmentImage, interiorImage],
  },
  'PROP-2036': {
    type: 'Apartment',
    availabilityStatus: 'available',
    approvalStatus: 'published',
    submittedAt: '2026-02-11',
    bedrooms: 2,
    bathrooms: 1,
    description: 'A two-bedroom upper-floor home in Suryabinayak with a covered balcony and an open-plan living and dining space.',
    amenities: ['Covered balcony', 'Solar backup', 'Parking'],
    images: [apartmentImage, interiorImage],
  },
  'PROP-2037': {
    type: 'Commercial property',
    availabilityStatus: 'available',
    approvalStatus: 'unpublished',
    submittedAt: '2026-02-10',
    bedrooms: 0,
    bathrooms: 1,
    description: 'A street-facing shop space in Jagati with a flexible open floor and easy access for customers.',
    amenities: ['Street frontage', 'Washroom', 'Water supply'],
    images: [commercialImage, interiorImage],
  },
  'PROP-2031': {
    type: 'Apartment',
    availabilityStatus: 'available',
    approvalStatus: 'pending',
    submittedAt: '2026-04-09',
    bedrooms: 2,
    bathrooms: 1,
    description: 'A comfortable apartment in Baneshwor close to offices, shops, and public transport routes.',
    amenities: ['Balcony', 'Water tank', 'Lift access'],
    images: [apartmentImage, interiorImage],
  },
  'PROP-2029': {
    type: 'House',
    availabilityStatus: 'unavailable',
    approvalStatus: 'rejected',
    submittedAt: '2026-02-20',
    bedrooms: 2,
    bathrooms: 1,
    description: 'A two-room home near Janakpur market, with a small courtyard and convenient access to neighborhood shops.',
    amenities: ['Courtyard', 'Water supply', 'Near market'],
    rejectionReason: 'The submitted property details need clearer ownership documentation.',
    images: [houseImage, interiorImage],
  },
  'PROP-2030': {
    type: 'Apartment',
    availabilityStatus: 'available',
    approvalStatus: 'rejected',
    submittedAt: '2026-02-21',
    bedrooms: 2,
    bathrooms: 1,
    description: 'A ground-floor family flat in Janakpur with a separate kitchen and a small outdoor sitting area.',
    amenities: ['Ground floor', 'Outdoor sitting area', 'Water tank'],
    rejectionReason: 'Please update the listing with complete room measurements and clear interior photos.',
    images: [apartmentImage, interiorImage],
  },
  'PROP-2028': {
    type: 'Room',
    availabilityStatus: 'unavailable',
    approvalStatus: 'rejected',
    submittedAt: '2026-03-01',
    bedrooms: 1,
    bathrooms: 1,
    description: 'A bright room in a shared home in Boudha with access to a common kitchen and a peaceful neighborhood setting.',
    amenities: ['Shared kitchen', 'Water supply', 'Near public transport'],
    rejectionReason: 'The listing needs an accurate description of shared facilities.',
    images: [roomImage, interiorImage],
  },
  'PROP-2025': {
    type: 'House',
    availabilityStatus: 'available',
    approvalStatus: 'published',
    submittedAt: '2026-02-17',
    bedrooms: 2,
    bathrooms: 2,
    description: 'A quiet two-bedroom home in Budhanilkantha with a private entrance and space for a small family.',
    amenities: ['Private entrance', 'Parking', 'Water tank', 'Solar backup'],
    images: [houseImage, interiorImage],
  },
  'PROP-2026': {
    type: 'Studio apartment',
    availabilityStatus: 'available',
    approvalStatus: 'published',
    submittedAt: '2026-02-16',
    bedrooms: 0,
    bathrooms: 1,
    description: 'A garden-level studio in Budhanilkantha with a practical kitchenette and a calm residential outlook.',
    amenities: ['Kitchenette', 'Garden access', 'Furnished'],
    images: [studioImage, interiorImage],
  },
}

const locations = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Janakpur']

function getCity(location) {
  const city = locations.find((name) => (
    location.endsWith(name) || location.startsWith(`${name},`)
  ))
  if (!city) {
    throw new Error(`Missing city mapping for property location: ${location}`)
  }

  return city
}

export const initialMockPropertyListings = initialMockPropertyOwners.flatMap((owner) =>
  owner.listings.map((listing) => {
    const listingDetails = listingDetailsById[listing.id]
    if (!listingDetails) {
      throw new Error(`Missing property listing mock details for ${listing.id}`)
    }

    return {
      id: listing.id,
      title: listing.title,
      location: listing.location,
      monthlyRentNpr: listing.monthlyRentNpr,
      ...listingDetails,
      city: getCity(listing.location),
      owner: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
        phone: owner.phone,
        location: owner.location,
        accountStatus: owner.status,
        verificationStatus: owner.verificationStatus,
      },
    }
  }),
)
