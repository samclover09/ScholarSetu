-- ScholarSetu Phase 4: PostgreSQL catalogue and review audit.
CREATE TABLE IF NOT EXISTS public.scholarships (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, provider TEXT NOT NULL,
  type TEXT NOT NULL, region TEXT NOT NULL, level TEXT NOT NULL,
  benefit TEXT NOT NULL, summary TEXT NOT NULL, eligibility TEXT NOT NULL,
  income TEXT NOT NULL, url TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT 'Check provider notice',
  application_status TEXT NOT NULL DEFAULT 'Check official portal',
  deadline DATE, source_url TEXT NOT NULL, last_verified DATE,
  verification_status TEXT NOT NULL DEFAULT 'Needs verification',
  eligibility_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS scholarships_region_idx ON public.scholarships(region);
CREATE INDEX IF NOT EXISTS scholarships_deadline_idx ON public.scholarships(deadline);
CREATE INDEX IF NOT EXISTS scholarships_active_idx ON public.scholarships(is_active);
CREATE TABLE IF NOT EXISTS public.scholarship_audit_log (
  id BIGSERIAL PRIMARY KEY, scholarship_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('created','updated','reviewed','flagged_outdated','archived','restored')),
  actor TEXT NOT NULL DEFAULT 'admin', changes JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS scholarship_audit_scholarship_idx
  ON public.scholarship_audit_log(scholarship_id, created_at DESC);
CREATE TABLE IF NOT EXISTS public.scholarship_review_state (
  scholarship_id TEXT PRIMARY KEY REFERENCES public.scholarships(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending','reviewed','outdated')),
  reviewed_by TEXT, reviewed_at TIMESTAMPTZ, note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
