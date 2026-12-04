import { Pool } from "pg";
import { scholarships } from "../../src/data.js";

const pool = globalThis.__scholarSetuPool || new Pool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 10000,
});
globalThis.__scholarSetuPool = pool;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!process.env.SCHOLARSETU_ADMIN_KEY ||
      req.headers.authorization !== `Bearer ${process.env.SCHOLARSETU_ADMIN_KEY}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const client = await pool.connect();
    let inserted = 0;
    try {
      await client.query("BEGIN");
      for (const s of scholarships) {
        const result = await client.query(
          `INSERT INTO public.scholarships
          (id,name,provider,type,region,level,benefit,summary,eligibility,income,url,
           academic_year,application_status,deadline,source_url,last_verified,
           verification_status,eligibility_data)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
          ON CONFLICT (id) DO NOTHING`,
          [s.id,s.name,s.provider,s.type,s.region,s.level,s.benefit,s.summary,
           s.eligibility,s.income,s.url,s.academicYear || "Check provider notice",
           s.applicationStatus || "Check official portal",s.deadline || null,
           s.sourceUrl || s.url,s.lastVerified || null,
           s.verificationStatus || "Needs verification",JSON.stringify(s.eligibilityData || {})]
        );
        inserted += result.rowCount;
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM public.scholarships");
    return res.status(200).json({ inserted, total: rows[0].count, message: "Initial catalogue seed completed. Existing records were preserved." });
  } catch (error) {
    console.error("Scholarship seed failed:", error.message);
    return res.status(503).json({ error: "Could not seed the scholarship catalogue." });
  }
}
