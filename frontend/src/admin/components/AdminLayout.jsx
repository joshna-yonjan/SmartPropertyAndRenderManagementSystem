import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AdminMockDataProvider } from '../context/AdminMockDataProvider.jsx'
import AdminNavbar from './AdminNavbar.jsx'
import AdminSidebar from './AdminSidebar.jsx'
import '../admin.css'

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <AdminMockDataProvider>
      <div className="admin-shell">
        <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="admin-main">
          <AdminNavbar onMenuClick={() => setSidebarOpen(true)} />
          <main className="admin-content">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminMockDataProvider>
  )
}

export default AdminLayout
