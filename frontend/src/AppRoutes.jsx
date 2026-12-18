import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import App from './App.jsx'

const AdminLayout = lazy(() => import('./admin/components/AdminLayout.jsx'))
const OverviewPage = lazy(() => import('./admin/pages/OverviewPage.jsx'))
const ComplaintsReportsPage = lazy(() => import('./admin/pages/ComplaintsReportsPage.jsx'))
const AiMonitoringPage = lazy(() => import('./admin/pages/AiMonitoringPage.jsx'))
const SettingsPage = lazy(() => import('./admin/pages/SettingsPage.jsx'))
const UserManagementPage = lazy(() => import('./admin/pages/UserManagementPage.jsx'))
const PropertyOwnersPage = lazy(() => import('./admin/pages/PropertyOwnersPage.jsx'))
const PropertyListingsPage = lazy(() => import('./admin/pages/PropertyListingsPage.jsx'))
const VerificationManagementPage = lazy(() => import('./admin/pages/VerificationManagementPage.jsx'))
const RentalAgreementsPage = lazy(() => import('./admin/pages/RentalAgreementsPage.jsx'))
const PaymentManagementPage = lazy(() => import('./admin/pages/PaymentManagementPage.jsx'))
const ViewingManagementPage = lazy(() => import('./admin/pages/ViewingManagementPage.jsx'))
const MaintenanceManagementPage = lazy(() => import('./admin/pages/MaintenanceManagementPage.jsx'))

function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p>Loading GharKhoj preview…</p>}>
        <Routes>
          <Route path="/" element={<App />} />
          <Route
            path="/admin"
            element={import.meta.env.DEV ? <AdminLayout /> : <Navigate to="/" replace />}
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<OverviewPage />} />
            <Route path="user-management" element={<UserManagementPage />} />
            <Route path="property-owners" element={<PropertyOwnersPage />} />
            <Route path="property-listings" element={<PropertyListingsPage />} />
            <Route path="verifications" element={<VerificationManagementPage />} />
            <Route path="rental-agreements" element={<RentalAgreementsPage />} />
            <Route path="payments" element={<PaymentManagementPage />} />
            <Route path="viewings" element={<ViewingManagementPage />} />
            <Route path="maintenance" element={<MaintenanceManagementPage />} />
            <Route path="complaints-reports" element={<ComplaintsReportsPage />} />
            <Route path="ai-monitoring" element={<AiMonitoringPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default AppRoutes
