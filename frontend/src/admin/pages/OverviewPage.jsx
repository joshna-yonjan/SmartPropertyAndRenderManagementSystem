import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarDays,
  Clock3,
  Download,
  MapPin,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import DataTable from '../components/DataTable.jsx'
import StatCard from '../components/StatCard.jsx'
import { activityByPeriod, attentionItems, overviewStats, recentListings } from '../data/mockData.js'

const listingColumns = [
  {
    key: 'property',
    label: 'Property',
    render: (listing) => (
      <div className="admin-property-cell">
        <div className="admin-property-avatar">{listing.initials}</div>
        <div>
          <span className="admin-property-title">{listing.title}</span>
          <span className="admin-property-type">{listing.id} · {listing.type}</span>
        </div>
      </div>
    ),
  },
  {
    key: 'location',
    label: 'Location',
    render: (listing) => (
      <span className="admin-location-cell"><MapPin size={14} aria-hidden="true" />{listing.location}</span>
    ),
  },
  {
    key: 'owner',
    label: 'Property owner',
    render: (listing) => (
      <span className="admin-owner-cell"><span className="admin-owner-avatar">{listing.initials}</span>{listing.owner}</span>
    ),
  },
  { key: 'rent', label: 'Monthly rent' },
  {
    key: 'status',
    label: 'Status',
    render: (listing) => (
      <span className={`admin-status ${listing.status === 'Active' ? 'admin-status-active' : 'admin-status-pending'}`}>
        <span />{listing.status}
      </span>
    ),
  },
]

function exportReport() {
  const rows = [
    ['Metric', 'Value'],
    ['Total registered users', overviewStats[0].value],
    ['Total property listings', overviewStats[1].value],
    ['Active rentals', overviewStats[2].value],
    ['Pending verifications', overviewStats[3].value],
    [],
    ['Listing ID', 'Property', 'Type', 'Location', 'Owner', 'Monthly rent', 'Status'],
    ...recentListings.map((listing) => [
      listing.id,
      listing.title,
      listing.type,
      listing.location,
      listing.owner,
      listing.rent,
      listing.status,
    ]),
  ]
  const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
  const file = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'gharkhoj-platform-overview.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

function OverviewPage() {
  const [period, setPeriod] = useState('30')
  const activity = activityByPeriod[period]

  return (
    <div className="admin-overview">
      <section className="admin-page-heading">
        <div>
          <div className="admin-page-eyebrow">ADMIN DASHBOARD <span className="admin-mock-tag">MOCK DATA</span></div>
          <h2>Platform overview</h2>
          <p>Here’s what’s happening across GharKhoj today.</p>
        </div>
        <div className="admin-page-actions">
          <label className="admin-date-filter">
            <CalendarDays size={16} aria-hidden="true" />
            <span className="admin-sr-only">Activity date range</span>
            <select value={period} onChange={(event) => setPeriod(event.target.value)}>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="year">This year</option>
            </select>
          </label>
          <button className="admin-button admin-button-secondary" type="button" onClick={exportReport}>
            <Download size={16} aria-hidden="true" />
            Export report
          </button>
        </div>
      </section>

      <section className="admin-stat-grid" aria-label="Platform statistics">
        {overviewStats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
      </section>

      <section className="admin-overview-grid">
        <article className="admin-panel admin-activity-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Monthly platform activity</h3>
              <p>Growth and activity across the platform</p>
            </div>
            <span className="admin-chart-period">{period === '30' ? 'Last 30 days' : period === '90' ? 'Last 90 days' : 'This year'}</span>
          </div>
          <div className="admin-chart-legend">
            <span><i className="admin-legend-users" />Users</span>
            <span><i className="admin-legend-listings" />Listings</span>
            <span><i className="admin-legend-rentals" />Rentals</span>
          </div>
          <div className="admin-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activity} margin={{ top: 10, right: 4, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="activityUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#146C60" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#146C60" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="activityListings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#79A9D2" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#79A9D2" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="activityRentals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A391CE" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#A391CE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#E9EEEE" strokeDasharray="3 4" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#849196', fontSize: 11 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#849196', fontSize: 11 }} tickFormatter={(value) => `${value >= 1000 ? `${value / 1000}k` : value}`} />
                <Tooltip
                  contentStyle={{ border: '1px solid #E4E9E9', borderRadius: 10, fontSize: 12 }}
                  formatter={(value, name) => [Number(value).toLocaleString(), name]}
                />
                <Area type="monotone" dataKey="users" name="Users" stroke="#146C60" strokeWidth={2.2} fill="url(#activityUsers)" activeDot={{ r: 4 }} />
                <Area type="monotone" dataKey="listings" name="Listings" stroke="#79A9D2" strokeWidth={2} fill="url(#activityListings)" activeDot={{ r: 4 }} />
                <Area type="monotone" dataKey="rentals" name="Rentals" stroke="#A391CE" strokeWidth={2} fill="url(#activityRentals)" activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="admin-panel admin-attention-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Needs attention</h3>
              <p>Items that may need your review</p>
            </div>
            <span className="admin-attention-total">{attentionItems.reduce((total, item) => total + Number(item.count), 0)}</span>
          </div>
          <div className="admin-attention-list">
            {attentionItems.map((item) => {
              const Icon = item.icon === 'owners' ? Users : item.icon === 'complaints' ? AlertTriangle : Building2
              return (
                <Link className="admin-attention-item" to={item.href} key={item.id}>
                  <span className={`admin-attention-icon admin-tone-${item.tone}`}><Icon size={18} aria-hidden="true" /></span>
                  <span className="admin-attention-copy">
                    <span className="admin-attention-title">{item.title}</span>
                    <span className="admin-attention-detail">{item.detail}</span>
                  </span>
                  <span className="admin-attention-count">{item.count}</span>
                  <ArrowRight className="admin-attention-arrow" size={16} aria-hidden="true" />
                </Link>
              )
            })}
          </div>
          <Link className="admin-text-link" to="/admin/verifications">View all requests <ArrowRight size={15} aria-hidden="true" /></Link>
        </article>
      </section>

      <section className="admin-panel admin-listings-panel">
        <div className="admin-panel-heading admin-listings-heading">
          <div>
            <h3>Recent property listings</h3>
            <p>Latest listings submitted by property owners <span className="admin-demo-note">· Example data</span></p>
          </div>
          <Link to="/admin/property-listings" className="admin-button admin-button-primary">
            Review listings <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <DataTable columns={listingColumns} rows={recentListings} rowKey="id" />
        <div className="admin-table-footer">
          <span>Showing <strong>5</strong> of <strong>4,382</strong> example listings</span>
          <Link to="/admin/property-listings">View all listings <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
      </section>

      <div className="admin-overview-footnote">
        <Clock3 size={14} aria-hidden="true" /> Preview data only · Not connected to live accounts or platform operations
      </div>
    </div>
  )
}

export default OverviewPage
