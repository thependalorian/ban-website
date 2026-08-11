// app/portal/dashboard/page.tsx
import { PageHero } from "@/components/blocks";
import { getSessionUser } from "@/lib/authz";
import { loadMembership } from "@/lib/account";
import { MembershipStatusCard } from "@/components/portal/MembershipStatusCard";
import { PortalNav } from "@/components/portal/PortalNav";

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  // These calls run in parallel
  const [user, membership] = await Promise.all([getSessionUser(), loadMembership()]);
  
  const firstName = user?.name?.split(" ")[0] ?? "Member";

  return (
    <div>
      <PageHero 
        title={`Welcome, ${firstName}`} 
        lead="This is your personal dashboard. Access your benefits and manage your membership here." 
      />
      <div className="p-4 md:p-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_2fr] lg:gap-8">
          {/* Left Column */}
          <div className="space-y-6">
            <MembershipStatusCard membership={membership} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <PortalNav />
          </div>
        </div>
      </div>
    </div>
  );
}