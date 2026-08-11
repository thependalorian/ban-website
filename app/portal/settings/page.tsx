import { PageHero } from "@/components/blocks";
import { AccountForm } from "@/components/AccountForm";
import { loadAccount } from "@/lib/account";

export const dynamic = "force-dynamic";

export default async function PortalSettingsPage() {
  const account = await loadAccount();
  return (
    <div>
      <PageHero title="Settings" lead="Manage your profile, profile picture, preferences, and password." />
      <div className="p-8">
        {account ? (
          <div className="max-w-3xl">
            <AccountForm initial={account} />
          </div>
        ) : (
          <p className="text-base-content/60">Sign in to manage your account.</p>
        )}
      </div>
    </div>
  );
}
