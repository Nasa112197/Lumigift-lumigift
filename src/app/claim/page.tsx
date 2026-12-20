/**
 * Claim deep-link page (Issue #701).
 *
 * URL format: /claim?token=<JWT>
 *
 * On load the page reads the `token` query parameter, validates it via the
 * /api/v1/claim/validate endpoint, and either renders the gift card ready for
 * claiming or shows a human-readable error with a support link.
 *
 * iOS Universal Links / Android App Links point to this URL so the native app
 * (or the PWA) opens directly to the claim flow without requiring navigation.
 */

import { Suspense } from "react";
import { ClaimPageClient } from "./ClaimPageClient";

export const metadata = {
  title: "Claim your Lumigift",
  description: "Open your time-locked gift",
};

export default function ClaimPage() {
  return (
    <main
      style={{
        maxWidth: 480,
        margin: "4rem auto",
        padding: "0 clamp(1rem, 4vw, 1.5rem)",
      }}
    >
      {/* Suspense required because ClaimPageClient reads searchParams via useSearchParams */}
      <Suspense fallback={<p style={{ textAlign: "center", color: "#9898b0" }}>Loading…</p>}>
        <ClaimPageClient />
      </Suspense>
    </main>
  );
}
