import { Construction } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  'user-management': 'User Management',
  'property-owners': 'Property Owners',
  'property-listings': 'Property Listings',
  verifications: 'Verifications',
  'rental-agreements': 'Rental Agreements',
  payments: 'Payments',
  viewings: 'Viewings',
  maintenance: 'Maintenance',
  'complaints-reports': 'Complaints and Reports',
  'ai-monitoring': 'AI Monitoring',
  settings: 'Settings',
}

function PlaceholderPage() {
  const { pathname } = useLocation()
  const currentPage = pathname.split('/').filter(Boolean).at(-1)
  const title = pageTitles[currentPage] || 'Admin page'

  return (
    <section className="admin-placeholder">
      <span className="admin-placeholder-icon"><Construction size={24} aria-hidden="true" /></span>
      <span className="admin-page-eyebrow">COMING SOON</span>
      <h2>{title}</h2>
      <p>This page is a temporary placeholder. Its tools and data will be added in a future development stage.</p>
      <span className="admin-placeholder-note">No live platform data or administrative actions are available in this preview.</span>
    </section>
  )
}

export default PlaceholderPage
