import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { team } from "@/db/schema";
import { Reveal } from "./Reveal";
import { EmptyState } from "./ui/EmptyState";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

// Reads the leadership team from the database (team table, ordered by sortOrder).
// No placeholder people and no external images: only real, seeded records render.
export async function LeadershipTeam() {
  const members = await db.select().from(team).orderBy(asc(team.sortOrder));

  if (members.length === 0) {
    return (
      <EmptyState
        icon="users"
        title="Our team is growing"
        description="Leadership profiles will be published here shortly."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {members.map((member, i) => (
        <Reveal key={member.id} delay={i * 0.05}>
          <div className="group">
            <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-box border border-base-300 bg-primary/5">
              <span className="text-4xl font-semibold tracking-tight text-primary/70">
                {initials(member.name)}
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-semibold tracking-tight">{member.name}</h3>
              <p className="text-sm text-base-content/70">{member.role}</p>
              {member.bio ? (
                <p className="mt-1.5 text-sm leading-relaxed text-base-content/60">{member.bio}</p>
              ) : null}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
