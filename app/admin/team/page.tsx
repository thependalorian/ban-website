import { asc } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { db } from "@/lib/db";
import { team } from "@/db/schema";
import { TeamClient } from "./TeamClient";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const rows = await db.select().from(team).orderBy(asc(team.sortOrder), asc(team.name));

  return (
    <div>
      <PageHero title="Manage Team" lead="The leadership shown on the About page. Ordered by sort order." />
      <div className="p-8">
        <TeamClient initial={rows} />
      </div>
    </div>
  );
}
