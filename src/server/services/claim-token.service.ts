/**
 * Claim token service (Issue #701).
 *
 * Issues short-lived signed JWTs that encode a gift ID.  These tokens are
 * embedded in deep-link URLs sent via SMS and email:
 *   https://lumigift.com/claim?token=<JWT>
 *
 * The token payload is minimal — only the gift ID and standard JWT claims —
 * so no PII travels in the URL.
 *
 * Token lifetime: 30 days (matching the existing invitation expiry).
 * Signing: HS256 using NEXTAUTH_SECRET (same secret used by NextAuth).
 */

import { SignJWT, jwtVerify, errors as joseErrors } from "jose";
import { serverConfig } from "@/server/config";

const CLAIM_TOKEN_EXPIRY = "30d";
const CLAIM_TOKEN_AUDIENCE = "lumigift:claim";
const CLAIM_TOKEN_ISSUER = "lumigift";

/** Result of a token validation attempt. */
export type ClaimTokenValidation =
  { valid: true; giftId: string } | { valid: false; reason: "expired" | "invalid" };

function getSecretKey(): Uint8Array {
  const secret = serverConfig.auth.secret ?? process.env.NEXTAUTH_SECRET ?? "";
  return new TextEncoder().encode(secret);
}

/**
 * Issues a signed JWT that encodes a gift ID for use in a deep-link URL.
 *
 * @param giftId - UUID of the gift the recipient should claim.
 * @returns Signed JWT string.
 */
export async function issueClaimToken(giftId: string): Promise<string> {
  return new SignJWT({ giftId })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(CLAIM_TOKEN_AUDIENCE)
    .setIssuer(CLAIM_TOKEN_ISSUER)
    .setIssuedAt()
    .setExpirationTime(CLAIM_TOKEN_EXPIRY)
    .sign(getSecretKey());
}

/**
 * Validates a claim token and returns its payload or a reason for rejection.
 *
 * @param token - JWT string from the deep-link URL.
 */
export async function validateClaimToken(token: string): Promise<ClaimTokenValidation> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      audience: CLAIM_TOKEN_AUDIENCE,
      issuer: CLAIM_TOKEN_ISSUER,
    });

    const giftId = payload.giftId;
    if (typeof giftId !== "string" || !giftId) {
      return { valid: false, reason: "invalid" };
    }

    return { valid: true, giftId };
  } catch (err) {
    if (err instanceof joseErrors.JWTExpired) {
      return { valid: false, reason: "expired" };
    }
    return { valid: false, reason: "invalid" };
  }
}
