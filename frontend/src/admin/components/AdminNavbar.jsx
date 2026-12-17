import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  dashboard: 'Platform overview',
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

function AdminNavbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const currentPage = pathname.split('/').filter(Boolean).at(-1) || 'dashboard'

  return (
    <header className="admin-navbar">
      <div className="admin-navbar-heading">
        <button className="admin-menu-button" type="button" aria-label="Open navigation" onClick={onMenuClick}>
          <Menu size={21} />
        </button>
        <div>
          <div className="admin-breadcrumb">GharKhoj <span>/</span> Platform</div>
          <h1>{pageTitles[currentPage] || 'Platform overview'}</h1>
        </div>
      </div>
      <div className="admin-navbar-right">
        <span className="admin-preview-badge"><span /> Mock data preview</span>
        <span className="admin-navbar-divider" />
        <div className="admin-profile">
          <div className="admin-profile-avatar">GA</div>
          <div className="admin-profile-copy">
            <span className="admin-profile-name">GharKhoj Admin</span>
            <span className="admin-profile-role">Platform administrator</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default AdminNavbar
