# ScholarSetu

Student-first discovery website for scholarships and financial aid across India.

## Run locally
```bash
npm install
npm run dev
``
Production build: `npm run build`

## Phase 2 features
- Interactive India state/UT map. Selecting a region filters the directory while central programmes remain visible.
- Region dropdown fallback if the map data service is unavailable.
- Student discovery matcher for state, education level and optional community details.
- Potential matches are clearly labelled as preliminary discovery results, not official eligibility decisions.
- Saved scholarships persist in the browser using local storage.
- Responsive map, matcher and opportunity cards.

## Map data
The map currently loads district geometry from the public GeoJSON file in [udit-001/india-maps-data](https://github.com/udit-001/india-maps-data) at runtime. The file uses the `st_nm` state-name property and contains district-level polygons. This is a community-maintained dataset, not an official legal boundary source; the upstream repository does not declare a repository licence. Review its terms and replace or self-host a properly licensed and verified boundary dataset before commercial or high-assurance use. The map is not intended for legal, political or boundary determination.

## Directory data integrity
The starter catalogue contains central schemes and selected state scholarship portals. Listings are deliberately marked **Needs verification**. Rules, amounts, active status, deadlines, income limits and required documents can change. Confirm all details on the linked official provider portal before applying. ScholarSetu is independent and is not a government website.

The matcher currently narrows the starter catalogue using region, education level and explicit community references in listing text. Income is collected as a profile input but is not yet used to make eligibility claims because scheme-specific income thresholds are not yet structured in the data. Missing data must never be interpreted as eligibility.

## Phase 3: data quality and review workspace\n- Scholarship records now include structured academic-year, application-status, deadline, source URL, last-checked date, verification label and eligibility metadata fields.\n- Added additional AY 2026-27 opportunities surfaced on the National Scholarship Portal (NSP) listing. The NSP page currently lists several named schemes with student application closing dates of 31 December 2026; these records link to the live NSP catalogue and were checked on 4 December 2026. Dates and availability can change; re-check the portal before acting.\n- Added a review workspace with local status tracking and JSON export. It is a prototype: review actions are saved in the current browser only, are not protected by staff authentication, and do not update the public catalogue or a shared database. “Reviewed locally” is not a verification certification.\n- No automated scraping or background freshness job is active yet. The current workflow requires a human to check the provider notification.\n\n## Source used for current NSP records\n- National Scholarship Portal, All Scholarships (Academic Year 2026-27): https://scholarships.gov.in/All-Scholarships\n- NSP student guidance and OTR information: https://scholarships.gov.in/Students\n\n## Phase 4: PostgreSQL foundation
- Provisioned a Neon PostgreSQL project through the Vercel integration in Singapore (AWS ap-southeast-1).
- Added schema for scholarship records, review state and an audit log in `database/schema.sql`.
- Added Vercel serverless API routes: `GET /api/scholarships` for public catalogue reads, `POST /api/admin/seed` for protected idempotent starter-catalogue seeding, and `GET/PATCH /api/admin/scholarships` for protected review operations.
- The frontend now attempts to load the live catalogue from PostgreSQL and falls back to the bundled starter data if the API is unavailable.
- Admin routes require the server-side `SCHOLARSETU_ADMIN_KEY` bearer secret. Keep it private. The current public data-review screen is still browser-local; a full authenticated admin sign-in and staff workflow remains to be connected and tested.
- Database schema has been created. Initial catalogue seeding is a separate protected action; it is not considered complete until the admin seed endpoint reports inserted/total counts.
- No automatic deadline scraping or official source verification job is active.

## Secure administrator authentication
- Neon Managed Better Auth is enabled for the production branch with email/password and email verification codes.
- The admin review API verifies Neon-issued JWTs against the branch JWKS and only permits the verified email configured in SCHOLARSETU_ADMIN_EMAIL.
- The authorized admin can sign up, verify their email by OTP, sign in, and record review actions. These actions persist in PostgreSQL and are written to the audit log.
- Public account registration is available through Neon Auth, but admin APIs deny every account except the configured, verified administrator.
- Production SMTP currently uses Neon's shared sender; configure a dedicated SMTP provider before relying on this for a high-volume production service.

## Roadmap
- Add verified private, NGO, institutional and emergency-aid opportunities.
- Convert scholarship records to structured, source-backed eligibility fields.
- Admin review workflow, last-verified dates and deadline monitoring.
- Student accounts, profile management and opt-in deadline alerts.
- Replace runtime map dependency with a properly licensed, self-hosted and validated India boundary dataset.

## Stack
React 18, Vite, CSS, Lucide icons, GitHub and Vercel.
