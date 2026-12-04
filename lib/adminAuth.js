import { createRemoteJWKSet, jwtVerify } from "jose";
let jwks;
function getJwks() {
  if (!process.env.NEON_AUTH_JWKS_URL) throw new Error("Auth signing keys are not configured.");
  if (!jwks) jwks = createRemoteJWKSet(new URL(process.env.NEON_AUTH_JWKS_URL));
  return jwks;
}
export async function requireScholarSetuAdmin(req, res) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) { res.status(401).json({ error: "Sign in with the authorized administrator account." }); return null; }
  try {
    const { payload } = await jwtVerify(token, getJwks(), { issuer: process.env.NEON_AUTH_BASE_URL });
    const email = String(payload.email || "").trim().toLowerCase();
    const verified = payload.email_verified === true || payload.emailVerified === true;
    const allowed = String(process.env.SCHOLARSETU_ADMIN_EMAIL || "").trim().toLowerCase();
    if (!verified || !email || !allowed || email !== allowed) {
      res.status(403).json({ error: "This verified account is not authorized to manage ScholarSetu." });
      return null;
    }
    return { email, userId: payload.sub || null };
  } catch (error) {
    console.error("Admin token verification failed:", error.message);
    res.status(401).json({ error: "Your sign-in session is invalid or expired. Please sign in again." });
    return null;
  }
}
