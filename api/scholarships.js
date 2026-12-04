import { Pool } from "pg";

const pool = globalThis.__scholarSetuPool || new Pool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 10000,
});
globalThis.__scholarSetuPool = pool;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const { rows } = await pool.query(
      `SELECT id, name, provider, type, region, level, benefit, summary,
              eligibility, income, url, academic_year AS "academicYear",
              application_status AS "applicationStatus", deadline,
              source_url AS "sourceUrl", last_verified AS "lastVerified",
              verification_status AS "verificationStatus", eligibility_data AS "eligibilityData"
       FROM public.scholarships
       WHERE is_active = TRUE
       ORDER BY name ASC`
    );
    return res.status(200).json({ scholarships: rows, count: rows.length, source: "Neon PostgreSQL" });
  } catch (error) {
    console.error("Scholarship listing API failed:", error.message);
    return res.status(503).json({ error: "Scholarship catalogue is temporarily unavailable." });
  }
}
