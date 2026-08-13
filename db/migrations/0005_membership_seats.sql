-- Corporate multi-seat: staff seats on a membership (admin-managed).

ALTER TABLE "memberships" ADD COLUMN IF NOT EXISTS "seat_count" integer NOT NULL DEFAULT 1;
