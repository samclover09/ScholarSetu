import { Pool } from "pg";

const pool = globalThis.__scholarSetuPool || new Pool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 10000,
});
globalThis.__scholarSetuPool = pool;

function authorized(req) {
  return Boolean(process.env.SCHOLARSETU_ADMIN_KEY) &&
    req.headers.authorization === `Bearer ${process.env.SCHOLARSETU_ADMIN_KEY}`;
}

export default async function handler(req, res) {
  if (!authorized(req)) return res.status(401).json({ error: "Unauthorized" });
  if (req.method === "GET") {
    try {
      const { rows } = await pool.query(
        `SELECT s.*, r.status AS review_status, r.reviewed_by, r.reviewed_at, r.note
         FROM public.scholarships s
         LEFT JOIN public.scholarship_review_state r ON r.scholarship_id=s.id
         ORDER BY s.updated_at DESC`
      );
      return res.status(200).json({ scholarships: rows });
    } catch (error) {
      console.error("Admin listing failed:", error.message);
      return res.status(503).json({ error: "Admin catalogue unavailable." });
    }
  }
  if (req.method !== "PATCH") {
    res.setHeader("Allow", "GET, PATCH");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { id, action, note = "" } = req.body || {};
  if (!id || !["reviewed", "outdated"].includes(action)) {
    return res.status(400).json({ error: "Provide a scholarship id and action: reviewed or outdated." });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO public.scholarship_review_state
       (scholarship_id,status,reviewed_by,reviewed_at,note,updated_at)
       VALUES ($1,$2,'admin',CASE WHEN $2='reviewed' THEN NOW() ELSE NULL END,$3,NOW())
       ON CONFLICT (scholarship_id) DO UPDATE SET
       status=EXCLUDED.status, reviewed_by=EXCLUDED.reviewed_by,
       reviewed_at=EXCLUDED.reviewed_at, note=EXCLUDED.note, updated_at=NOW()`,
      [id, action, note]
    );
    await client.query(
      "INSERT INTO public.scholarship_audit_log (scholarship_id,action,actor,changes) VALUES ($1,$2,'admin',$3::jsonb)",
      [id, action === "reviewed" ? "reviewed" : "flagged_outdated", JSON.stringify({ note })]
    );
    await client.query("COMMIT");
    return res.status(200).json({ ok: true, id, status: action });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Admin review update failed:", error.message);
    return res.status(503).json({ error: "Could not save review status." });
  } finally {
    client.release();
  }
}
