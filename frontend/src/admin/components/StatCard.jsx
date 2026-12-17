import {
  ArrowDownRight,
  ArrowUpRight,
  Ban,
  Building2,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  CreditCard,
  Clock3,
  Users,
} from 'lucide-react'

const statIcons = {
  users: Users,
  listings: Building2,
  rentals: ClipboardCheck,
  verifications: ClipboardCheck,
  tenants: Users,
  owners: Building2,
  suspended: Ban,
  verified: CircleCheck,
  pending: Clock3,
  rejected: CircleX,
  paymentReceived: CreditCard,
  paymentPending: Clock3,
  paymentOverdue: CircleX,
  securityDeposit: Building2,
}

function StatCard({ stat }) {
  const Icon = statIcons[stat.icon]
  const ChangeIcon = stat.direction === 'up' ? ArrowUpRight : ArrowDownRight

  return (
    <article className="admin-stat-card">
      <div className="admin-stat-top">
        <span className="admin-stat-label">{stat.label}</span>
        <span className={`admin-stat-icon admin-tone-${stat.tone}`}>
          <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <div className="admin-stat-value">{stat.value}</div>
      {(stat.change || stat.caption) && (
        <div className="admin-stat-footer">
          {stat.change && (
            <span className={`admin-stat-change ${stat.direction === 'down' ? 'admin-stat-change-down' : ''}`}>
              <ChangeIcon size={15} strokeWidth={2} aria-hidden="true" />
              {stat.change}
            </span>
          )}
          {stat.caption && <span>{stat.caption}</span>}
        </div>
      )}
    </article>
  )
}

export default StatCard
