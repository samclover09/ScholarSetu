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

## Roadmap
- Add verified private, NGO, institutional and emergency-aid opportunities.
- Convert scholarship records to structured, source-backed eligibility fields.
- Admin review workflow, last-verified dates and deadline monitoring.
- Student accounts, profile management and opt-in deadline alerts.
- Replace runtime map dependency with a properly licensed, self-hosted and validated India boundary dataset.

## Stack
React 18, Vite, CSS, Lucide icons, GitHub and Vercel.
