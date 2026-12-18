import {
  Ban,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  Search,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import { useLocation } from 'react-router-dom'
import useAdminMockData from '../context/useAdminMockData.js'

const pageSize = 8
const roleLabels = {
  tenant: 'Tenant',
  'property-owner': 'Property owner',
}

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

function formatRegistrationDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function UserManagementPage() {
  const { users, setUsers } = useAdminMockData()
  const { state } = useLocation()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [viewingUserId, setViewingUserId] = useState(state?.userId ?? null)
  const [pendingAction, setPendingAction] = useState(null)

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return users.filter((user) => {
      const matchesSearch = !query
        || user.name.toLocaleLowerCase().includes(query)
        || user.email.toLocaleLowerCase().includes(query)
      const matchesRole = roleFilter === 'all' || user.role === roleFilter
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  const pageCount = Math.ceil(filteredUsers.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentUsers = filteredUsers.slice((activePage - 1) * pageSize, activePage * pageSize)
  const selectedUser = users.find((user) => user.id === viewingUserId)
  const pendingUser = users.find((user) => user.id === pendingAction?.userId)
  const suspendedCount = users.filter((user) => user.status === 'suspended').length
  const tenantCount = users.filter((user) => user.role === 'tenant').length
  const ownerCount = users.filter((user) => user.role === 'property-owner').length

  const stats = [
    { label: 'Total users', value: users.length.toLocaleString(), caption: 'accounts in preview', icon: 'users', tone: 'teal' },
    { label: 'Tenants', value: tenantCount.toLocaleString(), caption: 'registered tenants', icon: 'tenants', tone: 'blue' },
    { label: 'Property owners', value: ownerCount.toLocaleString(), caption: 'registered owners', icon: 'owners', tone: 'purple' },
    { label: 'Suspended users', value: suspendedCount.toLocaleString(), caption: 'mock account status', icon: 'suspended', tone: 'amber' },
  ]

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function confirmAccountAction() {
    if (!pendingAction) return

    const nextStatus = pendingAction.action === 'suspend' ? 'suspended' : 'active'
    setUsers((currentUsersList) => currentUsersList.map((user) => (
      user.id === pendingAction.userId ? { ...user, status: nextStatus } : user
    )))
    setPendingAction(null)
  }

  const columns = [
    {
      key: 'name',
      label: 'User',
      render: (user) => (
        <div className="admin-user-identity">
          <span className={`admin-user-avatar admin-user-avatar-${user.role === 'tenant' ? 'tenant' : 'owner'}`}>
            {getInitials(user.name)}
          </span>
          <span className="admin-user-name-email">
            <span className="admin-user-name">{user.name}</span>
            <span className="admin-user-email">{user.email}</span>
          </span>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (user) => (
        <span className={`admin-user-role admin-user-role-${user.role}`}>
          {user.role === 'tenant' ? <Users size={13} aria-hidden="true" /> : <Building2 size={13} aria-hidden="true" />}
          {roleLabels[user.role]}
        </span>
      ),
    },
    {
      key: 'registeredAt',
      label: 'Registration date',
      render: (user) => formatRegistrationDate(user.registeredAt),
    },
    {
      key: 'status',
      label: 'Account status',
      render: (user) => (
        <span className={`admin-user-status admin-user-status-${user.status}`}>
          <span />{user.status === 'active' ? 'Active' : 'Suspended'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (user) => (
        <div className="admin-user-actions">
          <button className="admin-user-action-button" type="button" aria-label={`View ${user.name}`} title="View details" onClick={() => setViewingUserId(user.id)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          {user.status === 'active' ? (
            <button className="admin-user-action-button admin-user-action-suspend" type="button" aria-label={`Suspend ${user.name}`} title="Suspend account" onClick={() => setPendingAction({ userId: user.id, action: 'suspend' })}>
              <Ban size={16} aria-hidden="true" />
            </button>
          ) : (
            <button className="admin-user-action-button admin-user-action-reactivate" type="button" aria-label={`Reactivate ${user.name}`} title="Reactivate account" onClick={() => setPendingAction({ userId: user.id, action: 'reactivate' })}>
              <UserRoundCheck size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="admin-user-management">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>User Management</h2>
          <p>Review and manage tenant and property owner accounts.</p>
        </div>
        <span className="admin-user-preview-label"><span /> Local preview only</span>
      </section>

      <section className="admin-stat-grid" aria-label="User statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-panel admin-user-directory">
        <div className="admin-user-directory-heading">
          <div>
            <h3>User directory</h3>
            <p>Search, filter, and review mock user accounts.</p>
          </div>
          <span className="admin-user-total">{filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'}</span>
        </div>

        <div className="admin-user-filters">
          <label className="admin-user-search">
            <Search size={17} aria-hidden="true" />
            <span className="admin-sr-only">Search users by name or email</span>
            <input
              type="search"
              value={search}
              placeholder="Search by name or email..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by user role</span>
            <select value={roleFilter} onChange={(event) => updateFilters(() => setRoleFilter(event.target.value))}>
              <option value="all">All roles</option>
              <option value="tenant">Tenant</option>
              <option value="property-owner">Property owner</option>
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by account status</span>
            <select value={statusFilter} onChange={(event) => updateFilters(() => setStatusFilter(event.target.value))}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </label>
        </div>

        {currentUsers.length > 0 ? (
          <DataTable columns={columns} rows={currentUsers} rowKey="id" />
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><Search size={21} aria-hidden="true" /></span>
            <h4>No users found</h4>
            <p>Try another name or email, or clear the selected filters.</p>
            <button className="admin-user-clear-button" type="button" onClick={() => {
              updateFilters(() => {
                setSearch('')
                setRoleFilter('all')
                setStatusFilter('all')
              })
            }}>
              Clear search and filters
            </button>
          </div>
        )}

        {filteredUsers.length > 0 && (
          <div className="admin-user-pagination">
            <span className="admin-user-pagination-summary">
              Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredUsers.length)}</strong> of <strong>{filteredUsers.length}</strong> users
            </span>
            <nav className="admin-user-pagination-controls" aria-label="User table pagination">
              <button type="button" aria-label="Previous page" disabled={activePage === 1} onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 1))}>
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  type="button"
                  key={pageNumber}
                  aria-label={`Page ${pageNumber}`}
                  aria-current={pageNumber === activePage ? 'page' : undefined}
                  className={pageNumber === activePage ? 'admin-user-page-active' : ''}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              ))}
              <button type="button" aria-label="Next page" disabled={activePage === pageCount} onClick={() => setPage((currentPage) => Math.min(currentPage + 1, pageCount))}>
                <ChevronRight size={16} />
              </button>
            </nav>
          </div>
        )}
      </section>

      <div className="admin-overview-footnote">
        <Ban size={14} aria-hidden="true" /> Preview users and account status changes are stored in this page only.
      </div>

      {selectedUser && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal" role="dialog" aria-modal="true" aria-labelledby="admin-user-details-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">MOCK ACCOUNT</span>
                <h3 id="admin-user-details-title">User details</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close user details" onClick={() => setViewingUserId(null)}>
                <X size={19} />
              </button>
            </div>
            <div className="admin-user-detail-profile">
              <span className={`admin-user-avatar admin-user-avatar-large admin-user-avatar-${selectedUser.role === 'tenant' ? 'tenant' : 'owner'}`}>
                {getInitials(selectedUser.name)}
              </span>
              <div>
                <h4>{selectedUser.name}</h4>
                <span>{selectedUser.id}</span>
              </div>
            </div>
            <dl className="admin-user-details-list">
              <div><dt>Email address</dt><dd><Mail size={14} aria-hidden="true" />{selectedUser.email}</dd></div>
              <div><dt>Role</dt><dd>{roleLabels[selectedUser.role]}</dd></div>
              <div><dt>Registration date</dt><dd>{formatRegistrationDate(selectedUser.registeredAt)}</dd></div>
              <div><dt>Account status</dt><dd><span className={`admin-user-status admin-user-status-${selectedUser.status}`}><span />{selectedUser.status === 'active' ? 'Active' : 'Suspended'}</span></dd></div>
            </dl>
            <div className="admin-user-modal-footer">
              <span>Mock data only</span>
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setViewingUserId(null)}>Close</button>
            </div>
          </section>
        </div>
      )}

      {pendingAction && pendingUser && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-user-confirm-title">
            <div className={`admin-user-confirm-icon ${pendingAction.action === 'suspend' ? 'admin-confirm-suspend' : 'admin-confirm-reactivate'}`}>
              {pendingAction.action === 'suspend' ? <Ban size={21} aria-hidden="true" /> : <Check size={21} aria-hidden="true" />}
            </div>
            <h3 id="admin-user-confirm-title">{pendingAction.action === 'suspend' ? 'Suspend this account?' : 'Reactivate this account?'}</h3>
            <p>
              {pendingAction.action === 'suspend'
                ? `${pendingUser.name} will be marked as suspended in this local preview.`
                : `${pendingUser.name} will be marked as active in this local preview.`}
            </p>
            <span className="admin-user-confirm-note">This only changes mock data in the current page. No account or platform operation will be performed.</span>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setPendingAction(null)}>Cancel</button>
              <button
                className={`admin-button ${pendingAction.action === 'suspend' ? 'admin-user-confirm-danger' : 'admin-button-primary'}`}
                type="button"
                onClick={confirmAccountAction}
              >
                {pendingAction.action === 'suspend' ? 'Suspend account' : 'Reactivate account'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default UserManagementPage
