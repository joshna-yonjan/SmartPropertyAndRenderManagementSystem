import {
  BrainCircuit,
  Building2,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquareWarning,
  Settings,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'User Management', path: '/admin/user-management', icon: Users },
  { label: 'Property Owners', path: '/admin/property-owners', icon: Building2 },
  { label: 'Property Listings', path: '/admin/property-listings', icon: FileText },
  { label: 'Verifications', path: '/admin/verifications', icon: ClipboardCheck },
  { label: 'Rental Agreements', path: '/admin/rental-agreements', icon: FileCheck2 },
  { label: 'Payments', path: '/admin/payments', icon: CreditCard },
  { label: 'Viewings', path: '/admin/viewings', icon: CalendarDays },
  { label: 'Maintenance', path: '/admin/maintenance', icon: Wrench },
  { label: 'Complaints and Reports', path: '/admin/complaints-reports', icon: MessageSquareWarning },
  { label: 'AI Monitoring', path: '/admin/ai-monitoring', icon: BrainCircuit },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
]

function AdminSidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && <button className="admin-sidebar-scrim" type="button" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`admin-sidebar ${isOpen ? 'admin-sidebar-open' : ''}`}>
        <div className="admin-brand">
          <span className="admin-brand-mark" aria-hidden="true">G</span>
          <span className="admin-brand-name">Ghar<span>Khoj</span></span>
          <button className="admin-sidebar-close" type="button" aria-label="Close navigation" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        <div className="admin-workspace">
          <span className="admin-workspace-label">WORKSPACE</span>
          <span className="admin-workspace-name">Platform Admin</span>
        </div>
        <nav className="admin-nav" aria-label="Admin navigation">
          <span className="admin-nav-label">MENU</span>
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'admin-nav-link-active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <NavLink className="admin-nav-link admin-logout-link" to="/" onClick={onClose}>
            <LogOut size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>Logout</span>
          </NavLink>
          <div className="admin-sidebar-version">GharKhoj platform · Preview</div>
        </div>
      </aside>
    </>
  )
}

export default AdminSidebar
