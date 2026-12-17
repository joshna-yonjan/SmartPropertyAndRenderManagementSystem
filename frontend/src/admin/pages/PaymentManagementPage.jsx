import {
  AlertTriangle,
  Banknote,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Flag,
  History,
  MapPin,
  Receipt,
  Search,
  ShieldAlert,
  UserRound,
  X,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMemo, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import {
  getRecentPaymentMonths,
  initialMockPayments,
  paymentMethodOptions,
  paymentStatusLabels,
  paymentTypeLabels,
} from '../data/paymentManagementMockData.js'

const pageSize = 8
const statusColors = {
  paid: '#146C60',
  pending: '#D3A344',
  overdue: '#C77759',
  failed: '#B36565',
  refunded: '#7895B2',
}

function formatNpr(amount) {
  return `NPR ${amount.toLocaleString('en-IN')}`
}

function formatDate(date) {
  if (!date) return '—'
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getMonthKey(date) {
  return date ? date.slice(0, 7) : ''
}

function formatMonth(month) {
  return new Date(`${month}-01T12:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

function getInitials(name) {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

function getPaymentDate(payment) {
  return payment.actualPaymentDate || payment.dueDate
}

function getCollectionAmount(payment) {
  return ['failed', 'refunded'].includes(payment.status) ? 0 : payment.amountPaidNpr
}

function getOutstandingAmount(payment) {
  return ['pending', 'overdue'].includes(payment.status) ? payment.outstandingBalanceNpr : 0
}

function escapeCsv(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

function exportPayments(payments) {
  const rows = [
    [
      'Transaction ID',
      'Tenant',
      'Property owner',
      'Property',
      'Rental agreement ID',
      'Payment type',
      'Payment amount (NPR)',
      'Amount received (NPR)',
      'Outstanding balance (NPR)',
      'Payment method',
      'Due date',
      'Actual payment date',
      'Payment status',
      'Administrative review',
    ],
    ...payments.map((payment) => [
      payment.transactionId,
      payment.tenant.name,
      payment.owner.name,
      payment.property.title,
      payment.agreementId,
      paymentTypeLabels[payment.type],
      payment.amountNpr,
      payment.amountPaidNpr,
      payment.outstandingBalanceNpr,
      payment.paymentMethod,
      payment.dueDate,
      payment.actualPaymentDate || '',
      paymentStatusLabels[payment.status],
      payment.manualReview ? 'Flagged for manual review' : 'Not flagged',
    ]),
  ]
  const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n')
  const file = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = `gharkhoj-payment-transactions-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

function PaymentManagementPage() {
  const [payments, setPayments] = useState(initialMockPayments)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [monthFilter, setMonthFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date-newest')
  const [page, setPage] = useState(1)
  const [selectedPaymentId, setSelectedPaymentId] = useState(null)
  const [flagDialogOpen, setFlagDialogOpen] = useState(false)
  const [flagReason, setFlagReason] = useState('')
  const [reviewNote, setReviewNote] = useState('')

  const dateScopedPayments = useMemo(() => payments.filter((payment) => {
    const transactionDate = getPaymentDate(payment)
    const matchesMonth = monthFilter === 'all' || getMonthKey(transactionDate) === monthFilter
    const matchesFrom = !dateFrom || transactionDate >= dateFrom
    const matchesTo = !dateTo || transactionDate <= dateTo
    return matchesMonth && matchesFrom && matchesTo
  }), [payments, monthFilter, dateFrom, dateTo])

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return dateScopedPayments
      .filter((payment) => {
        const matchesSearch = !query
          || payment.transactionId.toLocaleLowerCase().includes(query)
          || payment.tenant.name.toLocaleLowerCase().includes(query)
          || payment.owner.name.toLocaleLowerCase().includes(query)
          || payment.property.title.toLocaleLowerCase().includes(query)
        const matchesType = typeFilter === 'all' || payment.type === typeFilter
        const matchesMethod = methodFilter === 'all' || payment.paymentMethod === methodFilter
        const matchesStatus = statusFilter === 'all' || payment.status === statusFilter
        return matchesSearch && matchesType && matchesMethod && matchesStatus
      })
      .sort((first, second) => {
        if (sortBy === 'amount-high') return second.amountNpr - first.amountNpr
        if (sortBy === 'amount-low') return first.amountNpr - second.amountNpr
        if (sortBy === 'date-oldest') return getPaymentDate(first).localeCompare(getPaymentDate(second))
        return getPaymentDate(second).localeCompare(getPaymentDate(first))
      })
  }, [dateScopedPayments, search, typeFilter, methodFilter, statusFilter, sortBy])

  const pageCount = Math.ceil(filteredPayments.length / pageSize)
  const activePage = Math.min(page, Math.max(pageCount, 1))
  const currentPayments = filteredPayments.slice((activePage - 1) * pageSize, activePage * pageSize)
  const selectedPayment = payments.find((payment) => payment.transactionId === selectedPaymentId)
  const paymentMonths = getRecentPaymentMonths(12)
  const chartMonths = monthFilter === 'all' ? paymentMonths.slice(6).reverse() : [monthFilter]

  const receivedNpr = dateScopedPayments.reduce((total, payment) => total + getCollectionAmount(payment), 0)
  const pendingNpr = dateScopedPayments.reduce((total, payment) => (
    total + (payment.status === 'pending' ? payment.outstandingBalanceNpr : 0)
  ), 0)
  const overdueNpr = dateScopedPayments.reduce((total, payment) => (
    total + (payment.status === 'overdue' ? payment.outstandingBalanceNpr : 0)
  ), 0)
  const depositsNpr = dateScopedPayments.reduce((total, payment) => (
    total + (payment.type === 'security-deposit' && payment.status !== 'refunded'
      ? getCollectionAmount(payment)
      : 0)
  ), 0)
  const stats = [
    { label: 'Total payments received', value: formatNpr(receivedNpr), caption: 'collected once; deposits included', icon: 'paymentReceived', tone: 'teal' },
    { label: 'Pending payments', value: formatNpr(pendingNpr), caption: 'remaining balance not yet due', icon: 'paymentPending', tone: 'amber' },
    { label: 'Overdue payments', value: formatNpr(overdueNpr), caption: 'outstanding balance past due', icon: 'paymentOverdue', tone: 'rose' },
    { label: 'Security deposits received', value: formatNpr(depositsNpr), caption: 'subset of total received', icon: 'securityDeposit', tone: 'blue' },
  ]

  const chartData = chartMonths.map((month) => ({
    month: new Date(`${month}-01T12:00:00`).toLocaleDateString('en-US', { month: 'short' }),
    fullMonth: formatMonth(month),
    collectionNpr: dateScopedPayments
      .filter((payment) => payment.type === 'monthly-rent' && getMonthKey(payment.actualPaymentDate) === month)
      .reduce((total, payment) => total + getCollectionAmount(payment), 0),
  }))
  const statusBreakdown = Object.entries(paymentStatusLabels)
    .map(([status, label]) => ({
      status,
      label,
      count: dateScopedPayments.filter((payment) => payment.status === status).length,
    }))
    .filter((item) => item.count > 0)
  const monthlyRentPayments = dateScopedPayments.filter((payment) => payment.type === 'monthly-rent')
  const rentReceivedNpr = monthlyRentPayments.reduce((total, payment) => total + getCollectionAmount(payment), 0)
  const rentOutstandingNpr = monthlyRentPayments.reduce((total, payment) => total + getOutstandingAmount(payment), 0)
  const comparisonScale = Math.max(rentReceivedNpr, rentOutstandingNpr, 1)

  function updateFilters(update) {
    setPage(1)
    update()
  }

  function resetFilters() {
    updateFilters(() => {
      setSearch('')
      setTypeFilter('all')
      setMethodFilter('all')
      setStatusFilter('all')
      setMonthFilter('all')
      setDateFrom('')
      setDateTo('')
      setSortBy('date-newest')
    })
  }

  function openPayment(paymentId, openFlagDialog = false) {
    setSelectedPaymentId(paymentId)
    setFlagDialogOpen(openFlagDialog)
    setFlagReason('')
    setReviewNote('')
  }

  function flagForManualReview() {
    if (!selectedPayment || !flagReason.trim() || selectedPayment.manualReview) return

    const flaggedAt = new Date().toISOString().slice(0, 10)
    const reason = flagReason.trim()
    const activity = {
      id: `${selectedPayment.transactionId}-review-${Date.now()}`,
      action: 'Flagged for manual review',
      at: flaggedAt,
      actor: 'GharKhoj Admin (mock)',
      message: reason,
    }

    setPayments((currentPaymentsList) => currentPaymentsList.map((payment) => (
      payment.transactionId === selectedPayment.transactionId
        ? { ...payment, manualReview: { reason, flaggedAt }, history: [...payment.history, activity] }
        : payment
    )))
    setFlagDialogOpen(false)
    setFlagReason('')
  }

  function addReviewNote() {
    if (!selectedPayment || !reviewNote.trim()) return

    const note = {
      id: `${selectedPayment.transactionId}-note-${selectedPayment.reviewNotes.length + 1}`,
      text: reviewNote.trim(),
      at: new Date().toISOString().slice(0, 10),
      actor: 'GharKhoj Admin (mock)',
    }
    const activity = {
      id: note.id,
      action: 'Administrative review note added',
      at: note.at,
      actor: note.actor,
      message: note.text,
    }

    setPayments((currentPaymentsList) => currentPaymentsList.map((payment) => (
      payment.transactionId === selectedPayment.transactionId
        ? { ...payment, reviewNotes: [...payment.reviewNotes, note], history: [...payment.history, activity] }
        : payment
    )))
    setReviewNote('')
  }

  const columns = [
    {
      key: 'transactionId',
      label: 'Transaction ID',
      render: (payment) => <span className="admin-payment-id">{payment.transactionId}</span>,
    },
    {
      key: 'tenant',
      label: 'Tenant',
      render: (payment) => (
        <span className="admin-payment-person">
          <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(payment.tenant.name)}</span>
          {payment.tenant.name}
        </span>
      ),
    },
    {
      key: 'owner',
      label: 'Property owner',
      render: (payment) => (
        <span className="admin-payment-person">
          <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(payment.owner.name)}</span>
          {payment.owner.name}
        </span>
      ),
    },
    {
      key: 'property',
      label: 'Property',
      render: (payment) => (
        <span className="admin-payment-property">
          <strong>{payment.property.title}</strong>
          <small><MapPin size={11} aria-hidden="true" />{payment.property.location}</small>
        </span>
      ),
    },
    {
      key: 'agreementId',
      label: 'Rental agreement',
      render: (payment) => <span className="admin-payment-id">{payment.agreementId}</span>,
    },
    {
      key: 'type',
      label: 'Payment type',
      render: (payment) => <span className={`admin-payment-type admin-payment-type-${payment.type}`}>{paymentTypeLabels[payment.type]}</span>,
    },
    {
      key: 'amountNpr',
      label: 'Amount',
      render: (payment) => (
        <span className={`admin-payment-amount ${payment.status === 'overdue' ? 'admin-payment-amount-overdue' : ''}`}>
          {formatNpr(payment.amountNpr)}
          {payment.outstandingBalanceNpr > 0 && <small>{formatNpr(payment.outstandingBalanceNpr)} outstanding</small>}
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      label: 'Payment method',
      render: (payment) => <span className="admin-payment-method">{payment.paymentMethod}</span>,
    },
    {
      key: 'dueDate',
      label: 'Payment due',
      render: (payment) => (
        <span className={`admin-payment-date ${payment.status === 'overdue' ? 'admin-payment-date-overdue' : ''}`}>
          {formatDate(payment.dueDate)}
          {payment.status === 'overdue' && <small><AlertTriangle size={10} aria-hidden="true" />Past due</small>}
        </span>
      ),
    },
    {
      key: 'actualPaymentDate',
      label: 'Actual payment',
      render: (payment) => formatDate(payment.actualPaymentDate),
    },
    {
      key: 'status',
      label: 'Payment status',
      render: (payment) => (
        <span className="admin-payment-status-stack">
          <span className={`admin-payment-status admin-payment-status-${payment.status}`}>
            <span />{paymentStatusLabels[payment.status]}
          </span>
          {payment.manualReview && <small className="admin-payment-review-label"><Flag size={10} aria-hidden="true" />Manual review</small>}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (payment) => (
        <div className="admin-payment-actions">
          <button className="admin-user-action-button" type="button" aria-label={`View ${payment.transactionId} details`} title="View transaction details" onClick={() => openPayment(payment.transactionId)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          <button
            className={`admin-user-action-button ${payment.manualReview ? 'admin-payment-flagged-action' : 'admin-payment-flag-action'}`}
            type="button"
            aria-label={payment.manualReview ? `View manual review flag for ${payment.transactionId}` : `Flag ${payment.transactionId} for manual review`}
            title={payment.manualReview ? 'View manual review flag' : 'Flag for manual review'}
            onClick={() => openPayment(payment.transactionId, !payment.manualReview)}
          >
            <Flag size={15} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="admin-payment-management">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">PLATFORM ADMIN <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Payment Management</h2>
          <p>Monitor fictional rental transactions, collections, and outstanding balances.</p>
        </div>
        <div className="admin-page-actions">
          <label className="admin-payment-month-filter">
            <CalendarDays size={15} aria-hidden="true" />
            <span className="admin-sr-only">Filter payment analytics by month</span>
            <select value={monthFilter} onChange={(event) => updateFilters(() => setMonthFilter(event.target.value))}>
              <option value="all">All months</option>
              {paymentMonths.map((month) => <option value={month} key={month}>{formatMonth(month)}</option>)}
            </select>
          </label>
          <button className="admin-button admin-button-secondary" type="button" onClick={() => exportPayments(filteredPayments)} disabled={filteredPayments.length === 0}>
            <Download size={15} aria-hidden="true" />
            Export filtered CSV
          </button>
        </div>
      </section>

      <section className="admin-stat-grid" aria-label="Payment statistics">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-payment-analytics" aria-label="Payment analytics">
        <article className="admin-panel admin-payment-chart-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Monthly rent collection</h3>
              <p>Recorded rental amounts received · NPR</p>
            </div>
            <span className="admin-payment-chart-period">{monthFilter === 'all' ? 'Recent 6 months' : formatMonth(monthFilter)}</span>
          </div>
          {chartData.length > 0 && dateScopedPayments.length > 0 ? (
            <div className="admin-payment-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 3, bottom: 0 }}>
                  <defs>
                    <linearGradient id="paymentCollection" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#146C60" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#146C60" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#E9EEEE" strokeDasharray="3 4" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#849196', fontSize: 10 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#849196', fontSize: 9 }} tickFormatter={(value) => value >= 1000 ? `${Math.round(value / 1000)}k` : value} />
                  <Tooltip
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullMonth || ''}
                    formatter={(value) => [formatNpr(Number(value)), 'Rent received']}
                    contentStyle={{ border: '1px solid #E4E9E9', borderRadius: 9, fontSize: 10 }}
                  />
                  <Area type="monotone" dataKey="collectionNpr" name="Rent received" stroke="#146C60" strokeWidth={2.2} fill="url(#paymentCollection)" activeDot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="admin-payment-chart-empty">No rent payments are available for this date range.</div>
          )}
        </article>

        <article className="admin-panel admin-payment-status-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Payment status breakdown</h3>
              <p>Transaction counts for the selected dates</p>
            </div>
            <span className="admin-payment-chart-period">{dateScopedPayments.length} records</span>
          </div>
          {statusBreakdown.length > 0 ? (
            <>
              <div className="admin-payment-status-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusBreakdown} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={2}>
                      {statusBreakdown.map((item) => <Cell key={item.status} fill={statusColors[item.status]} />)}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${value} ${Number(value) === 1 ? 'transaction' : 'transactions'}`, name]} contentStyle={{ border: '1px solid #E4E9E9', borderRadius: 9, fontSize: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="admin-payment-status-legend">
                {statusBreakdown.map((item) => (
                  <span key={item.status}>
                    <i style={{ backgroundColor: statusColors[item.status] }} />
                    {item.label}<strong>{item.count}</strong>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="admin-payment-chart-empty">No transaction statuses to show.</div>
          )}
        </article>

        <article className="admin-panel admin-payment-comparison-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Paid versus outstanding rent</h3>
              <p>Monthly rent only · excludes failed and refunded transactions</p>
            </div>
          </div>
          <div className="admin-payment-comparison">
            <div>
              <span><i className="admin-payment-comparison-paid" />Paid / received</span>
              <strong>{formatNpr(rentReceivedNpr)}</strong>
              <div className="admin-payment-comparison-track"><span className="admin-payment-comparison-paid" style={{ width: `${(rentReceivedNpr / comparisonScale) * 100}%` }} /></div>
            </div>
            <div>
              <span><i className="admin-payment-comparison-outstanding" />Outstanding balance</span>
              <strong>{formatNpr(rentOutstandingNpr)}</strong>
              <div className="admin-payment-comparison-track"><span className="admin-payment-comparison-outstanding" style={{ width: `${(rentOutstandingNpr / comparisonScale) * 100}%` }} /></div>
            </div>
          </div>
          <p className="admin-payment-analytics-note">Totals follow the selected month and date range. Security deposits are included once in payments received; the deposit card is a subset.</p>
        </article>
      </section>

      <section className="admin-panel admin-payment-directory">
        <div className="admin-user-directory-heading">
          <div>
            <h3>Payment transactions</h3>
            <p>Fictional records linked to existing mock rental agreements. Methods are labels only.</p>
          </div>
          <span className="admin-user-total">{filteredPayments.length} {filteredPayments.length === 1 ? 'transaction' : 'transactions'}</span>
        </div>

        <div className="admin-user-filters admin-payment-filters">
          <label className="admin-user-search">
            <Search size={16} aria-hidden="true" />
            <span className="admin-sr-only">Search by transaction, tenant, owner, or property</span>
            <input
              type="search"
              value={search}
              placeholder="Search ID, tenant, owner, property..."
              onChange={(event) => updateFilters(() => setSearch(event.target.value))}
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => updateFilters(() => setSearch(''))}>
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by payment type</span>
            <select value={typeFilter} onChange={(event) => updateFilters(() => setTypeFilter(event.target.value))}>
              <option value="all">All payment types</option>
              {Object.entries(paymentTypeLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by payment method</span>
            <select value={methodFilter} onChange={(event) => updateFilters(() => setMethodFilter(event.target.value))}>
              <option value="all">All payment methods</option>
              {paymentMethodOptions.map((method) => <option value={method} key={method}>{method}</option>)}
            </select>
          </label>
          <label className="admin-user-filter-select">
            <span className="admin-sr-only">Filter by payment status</span>
            <select value={statusFilter} onChange={(event) => updateFilters(() => setStatusFilter(event.target.value))}>
              <option value="all">All payment statuses</option>
              {Object.entries(paymentStatusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="admin-payment-sort">
            <Banknote size={15} aria-hidden="true" />
            <span className="admin-sr-only">Sort transactions</span>
            <select value={sortBy} onChange={(event) => updateFilters(() => setSortBy(event.target.value))}>
              <option value="date-newest">Date: newest first</option>
              <option value="date-oldest">Date: oldest first</option>
              <option value="amount-high">Amount: high to low</option>
              <option value="amount-low">Amount: low to high</option>
            </select>
          </label>
        </div>

        <div className="admin-payment-date-filters">
          <span><CalendarDays size={14} aria-hidden="true" />Date range</span>
          <label>
            <span className="admin-sr-only">Payment date from</span>
            <input type="date" value={dateFrom} onChange={(event) => updateFilters(() => setDateFrom(event.target.value))} />
          </label>
          <span className="admin-payment-date-separator">to</span>
          <label>
            <span className="admin-sr-only">Payment date to</span>
            <input type="date" value={dateTo} onChange={(event) => updateFilters(() => setDateTo(event.target.value))} />
          </label>
          {(dateFrom || dateTo) && <span className="admin-payment-date-hint">Actual payment date, or due date if unpaid</span>}
          {(search || typeFilter !== 'all' || methodFilter !== 'all' || statusFilter !== 'all' || monthFilter !== 'all' || dateFrom || dateTo) && (
            <button type="button" className="admin-user-clear-button admin-payment-clear-button" onClick={resetFilters}>Clear filters</button>
          )}
        </div>

        {currentPayments.length > 0 ? (
          <DataTable columns={columns} rows={currentPayments} rowKey="transactionId" />
        ) : (
          <div className="admin-user-empty">
            <span className="admin-user-empty-icon"><Search size={21} aria-hidden="true" /></span>
            <h4>No payment transactions found</h4>
            <p>Try another search or adjust the selected filters and date range.</p>
            <button className="admin-user-clear-button" type="button" onClick={resetFilters}>Clear search and filters</button>
          </div>
        )}

        {filteredPayments.length > 0 && (
          <div className="admin-user-pagination">
            <span className="admin-user-pagination-summary">
              Showing <strong>{(activePage - 1) * pageSize + 1}–{Math.min(activePage * pageSize, filteredPayments.length)}</strong> of <strong>{filteredPayments.length}</strong> transactions
            </span>
            <nav className="admin-user-pagination-controls" aria-label="Payment transaction pagination">
              <button type="button" aria-label="Previous page" disabled={activePage === 1} onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 1))}>
                <ChevronLeft size={16} aria-hidden="true" />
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
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </nav>
          </div>
        )}
      </section>

      <div className="admin-overview-footnote">
        <ShieldAlert size={14} aria-hidden="true" />
        Preview data only · Admin review notes are local · No money movement, refunds, or payment gateway integration is available.
      </div>

      {selectedPayment && (
        <div className="admin-modal-backdrop">
          <section className="admin-user-modal admin-payment-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-payment-detail-title">
            <div className="admin-user-modal-heading">
              <div>
                <span className="admin-page-eyebrow">PAYMENT TRANSACTION · FICTIONAL PREVIEW</span>
                <h3 id="admin-payment-detail-title">{selectedPayment.transactionId}</h3>
              </div>
              <button className="admin-modal-close" type="button" aria-label="Close payment details" onClick={() => setSelectedPaymentId(null)}>
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="admin-payment-detail-heading">
              <div>
                <strong>{formatNpr(selectedPayment.amountNpr)}</strong>
                <span>{paymentTypeLabels[selectedPayment.type]} · {selectedPayment.paymentMethod}</span>
              </div>
              <span className={`admin-payment-status admin-payment-status-${selectedPayment.status}`}>
                <span />{paymentStatusLabels[selectedPayment.status]}
              </span>
            </div>

            <section className="admin-payment-detail-section">
              <h4><UserRound size={15} aria-hidden="true" /> Transaction parties</h4>
              <div className="admin-payment-parties">
                <article>
                  <span className="admin-user-avatar admin-user-avatar-tenant">{getInitials(selectedPayment.tenant.name)}</span>
                  <span><strong>{selectedPayment.tenant.name}</strong><small>Tenant</small></span>
                </article>
                <article>
                  <span className="admin-user-avatar admin-user-avatar-owner">{getInitials(selectedPayment.owner.name)}</span>
                  <span><strong>{selectedPayment.owner.name}</strong><small>Property owner</small></span>
                </article>
              </div>
            </section>

            <section className="admin-payment-detail-section">
              <h4><FileText size={15} aria-hidden="true" /> Transaction details</h4>
              <dl className="admin-payment-detail-grid">
                <div><dt>Property</dt><dd>{selectedPayment.property.title} · {selectedPayment.property.location}</dd></div>
                <div><dt>Rental agreement</dt><dd>{selectedPayment.agreementId}</dd></div>
                <div><dt>Payment type</dt><dd>{paymentTypeLabels[selectedPayment.type]}</dd></div>
                <div><dt>Payment method</dt><dd>{selectedPayment.paymentMethod} <small>· fictional label</small></dd></div>
                <div><dt>Payment amount</dt><dd>{formatNpr(selectedPayment.amountNpr)}</dd></div>
                <div><dt>Recorded amount received</dt><dd>{formatNpr(getCollectionAmount(selectedPayment))}</dd></div>
                <div><dt>Outstanding balance</dt><dd className={selectedPayment.status === 'overdue' ? 'admin-payment-detail-overdue' : ''}>{formatNpr(selectedPayment.outstandingBalanceNpr)}</dd></div>
                <div><dt>Payment due date</dt><dd>{formatDate(selectedPayment.dueDate)}</dd></div>
                <div><dt>Actual payment date</dt><dd>{formatDate(selectedPayment.actualPaymentDate)}</dd></div>
                <div><dt>Administrative review</dt><dd>{selectedPayment.manualReview ? 'Flagged for manual review' : 'Not flagged'}</dd></div>
              </dl>
              <p className="admin-payment-readonly-note">Admins can review this fictional record but cannot change its amount or payment status, collect money, transfer funds, or issue refunds.</p>
            </section>

            <section className="admin-payment-detail-section">
              <div className="admin-payment-receipt-heading">
                <h4><Receipt size={15} aria-hidden="true" /> Fictional payment receipt</h4>
                <span>Preview only · not proof of transfer</span>
              </div>
              <div className="admin-payment-receipt">
                <div className="admin-payment-receipt-top">
                  <span>GHARKHOJ</span>
                  <span>MOCK RECEIPT</span>
                </div>
                <strong>{selectedPayment.transactionId}</strong>
                <span>{selectedPayment.tenant.name} · {selectedPayment.property.title}</span>
                <span>{formatDate(selectedPayment.actualPaymentDate || selectedPayment.dueDate)} · {selectedPayment.paymentMethod}</span>
                <b>{formatNpr(selectedPayment.amountNpr)}</b>
                <small>{selectedPayment.status === 'paid' ? 'FICTIONAL PAID RECORD' : `${paymentStatusLabels[selectedPayment.status].toLocaleUpperCase()} · SIMULATED RECORD`}</small>
              </div>
              <p className="admin-payment-readonly-note">No bank account, wallet credential, payment token, or real receipt is stored or displayed.</p>
            </section>

            {selectedPayment.manualReview && (
              <div className="admin-payment-review-notice">
                <Flag size={14} aria-hidden="true" />
                <span><strong>Flagged for manual review · {formatDate(selectedPayment.manualReview.flaggedAt)}</strong>{selectedPayment.manualReview.reason}</span>
              </div>
            )}

            <section className="admin-payment-detail-section">
              <h4><History size={15} aria-hidden="true" /> Transaction activity history</h4>
              <ol className="admin-payment-history">
                {selectedPayment.history.map((item) => (
                  <li key={item.id}>
                    <span className={item.action.includes('review') || item.action.includes('Review') ? 'admin-payment-history-review' : ''}>
                      {item.action.includes('review') || item.action.includes('Review') ? <Flag size={10} aria-hidden="true" /> : <span />}
                    </span>
                    <div>
                      <strong>{item.action}</strong>
                      <small>{item.actor} · {formatDate(item.at)}</small>
                      {item.message && <p>{item.message}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="admin-payment-detail-section admin-payment-notes-section">
              <h4><FileText size={15} aria-hidden="true" /> Administrative review notes <span>{selectedPayment.reviewNotes.length}</span></h4>
              {selectedPayment.reviewNotes.length > 0 && (
                <ul className="admin-payment-notes">
                  {selectedPayment.reviewNotes.map((note) => (
                    <li key={note.id}>
                      <p>{note.text}</p>
                      <small>{note.actor} · {formatDate(note.at)}</small>
                    </li>
                  ))}
                </ul>
              )}
              <label className="admin-payment-note-field">
                <span className="admin-sr-only">Add an administrative review note</span>
                <textarea value={reviewNote} maxLength={300} placeholder="Add a mock administrative review note..." onChange={(event) => setReviewNote(event.target.value)} />
              </label>
              <button className="admin-button admin-button-secondary admin-payment-note-button" type="button" disabled={!reviewNote.trim()} onClick={addReviewNote}>
                Add review note
              </button>
            </section>

            <div className="admin-user-modal-footer admin-payment-modal-footer">
              <span>Local mock review only · Payment amounts and statuses are read-only.</span>
              <div>
                {!selectedPayment.manualReview && (
                  <button className="admin-button admin-payment-flag-button" type="button" onClick={() => setFlagDialogOpen(true)}>
                    <Flag size={14} aria-hidden="true" />Flag for review
                  </button>
                )}
                <button className="admin-button admin-button-secondary" type="button" onClick={() => setSelectedPaymentId(null)}>Close</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {selectedPayment && flagDialogOpen && (
        <div className="admin-modal-backdrop admin-payment-flag-backdrop">
          <section className="admin-user-modal admin-user-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-payment-flag-title">
            <div className="admin-user-confirm-icon admin-payment-flag-icon"><Flag size={20} aria-hidden="true" /></div>
            <h3 id="admin-payment-flag-title">Flag transaction for manual review?</h3>
            <p>{selectedPayment.transactionId} will be marked for a human review in this local preview. The transaction amount and payment status will not change.</p>
            <label className="admin-payment-reason-field">
              <span>Reason for manual review</span>
              <textarea value={flagReason} maxLength={300} placeholder="Explain what needs review..." onChange={(event) => setFlagReason(event.target.value)} />
            </label>
            <small className="admin-user-confirm-note">Mock action only. No payment, transfer, or refund will be initiated.</small>
            <div className="admin-user-confirm-actions">
              <button className="admin-button admin-button-secondary" type="button" onClick={() => setFlagDialogOpen(false)}>Cancel</button>
              <button className="admin-button admin-payment-flag-confirm" type="button" disabled={!flagReason.trim()} onClick={flagForManualReview}>
                <Flag size={14} aria-hidden="true" />Flag for review
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default PaymentManagementPage
