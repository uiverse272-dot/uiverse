-- Supabase's Data API (PostgREST) answers to the anon key with the anon and authenticated roles,
-- and Supabase grants those roles every table created in public. These tables hold session and
-- OAuth tokens, and only the server reads them, as their owner (postgres) — which RLS doesn't
-- restrict. So: RLS on with no policies, and the grants taken back where those roles exist.
ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "session" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "account" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "verification" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "collection" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "save" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "pin" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON "user", "session", "account", "verification", "collection", "save", "pin" FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', r);
    END IF;
  END LOOP;
END $$;
