// components/portal/MembershipStatusCard.tsx
import { type MembershipInfo } from '@/lib/account';
import { Icon } from '@/components/Icon';
import Link from 'next/link';

const tierLabel: Record<string, string> = {
  student: "Student Member",
  individual: "Individual Member",
  corporate: "Corporate Member",
};

const statusColors: Record<string, string> = {
    active: 'badge-success',
    pending: 'badge-warning',
    lapsed: 'badge-error',
    cancelled: 'badge-neutral',
}

export function MembershipStatusCard({ membership }: { membership: MembershipInfo | null }) {
  if (!membership) {
    return (
      <div className="card bg-base-200">
        <div className="card-body text-center">
          <h3 className="text-lg font-semibold">No Membership Found</h3>
          <p className="text-base-content/70">You do not have an active membership yet.</p>
          <div className="card-actions justify-center mt-4">
            <Link href="/apply" className="btn btn-primary">
              Apply for membership
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const renews = membership.renewsAt ? new Date(membership.renewsAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';

  return (
    <div className="card bg-base-200">
      <div className="card-body">
        <h2 className="card-title mb-4">Membership Status</h2>
        <div className="stats stats-vertical shadow-inner bg-base-100">
          <div className="stat">
            <div className="stat-figure text-primary">
              <Icon name="identification-card" size={32} />
            </div>
            <div className="stat-title">Tier</div>
            <div className="stat-value text-primary">{tierLabel[membership.tier] ?? membership.tier}</div>
          </div>
          
          <div className="stat">
            <div className="stat-figure text-secondary">
              <Icon name="check-circle" size={32} />
            </div>
            <div className="stat-title">Status</div>
            <div className="stat-value text-secondary">
                <span className={`badge ${statusColors[membership.status] || 'badge-ghost'} badge-lg capitalize`}>
                    {membership.status}
                </span>
            </div>
          </div>
          
          <div className="stat">
            <div className="stat-figure text-accent">
                <Icon name="calendar" size={32} />
            </div>
            <div className="stat-title">Renews On</div>
            <div className="stat-value">{renews}</div>
          </div>
        </div>
        <div className="card-actions mt-6">
            <Link href="/portal/membership" className="btn btn-sm btn-ghost">
              Manage membership <Icon name="arrow" size={16} />
            </Link>
        </div>
      </div>
    </div>
  );
}
