/**
 * E2E tests for the claim deep-link flow (Issue #701).
 *
 * Verifies that:
 * - A valid deep-link opens the claim page and renders the gift card
 * - An invalid token shows a human-readable error with a support link
 * - An expired token shows an expiry-specific error message
 * - The claim page works on a mobile viewport (375 × 812 — iPhone 13)
 *
 * These tests run against the running Next.js dev/preview server.
 * The base URL is configured via PLAYWRIGHT_BASE_URL or defaults to http://localhost:3000.
 */

import { test, expect, devices } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

// ─── Desktop viewport tests ───────────────────────────────────────────────────

test.describe("Claim deep-link (desktop)", () => {
  test("missing token shows an error", async ({ page }) => {
    await page.goto(`${BASE_URL}/claim`);
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByRole("alert")).toContainText("No claim token");
    await expect(page.getByRole("link", { name: /support/i })).toBeVisible();
  });

  test("invalid token shows a human-readable error with support link", async ({ page }) => {
    await page.goto(`${BASE_URL}/claim?token=this-is-not-a-jwt`);
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByRole("alert")).toContainText(/invalid/i);
    const supportLink = page.getByRole("link", { name: /support/i });
    await expect(supportLink).toBeVisible();
    await expect(supportLink).toHaveAttribute("href", /lumigift\.com\/help/);
  });

  test("expired token shows an expiry-specific error", async ({ page }) => {
    // This JWT was signed with a test secret and expired in the past.
    // eyJ... is a real expired token with audience lumigift:claim
    // For the test we stub the API response via route interception.
    await page.route("**/api/v1/claim/validate*", (route) => {
      route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          error: "This claim link has expired. Please contact the sender.",
          code: "TOKEN_EXPIRED",
        }),
      });
    });

    await page.goto(`${BASE_URL}/claim?token=expired-token`);
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByRole("alert")).toContainText(/expired/i);
    await expect(page.getByRole("link", { name: /support/i })).toBeVisible();
  });

  test("valid token renders the gift card", async ({ page }) => {
    // Stub a successful validate response with a minimal gift object.
    await page.route("**/api/v1/claim/validate*", (route) => {
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            id: "test-gift-id",
            senderId: "sender-1",
            recipientPhoneHash: "abc",
            recipientName: "Amara",
            amountNgn: 5000,
            amountUsdc: "3.0000000",
            unlockAt: new Date(Date.now() + 86_400_000).toISOString(),
            status: "locked",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        }),
      });
    });

    await page.goto(`${BASE_URL}/claim?token=valid-token`);

    // The gift card article should be rendered
    await expect(page.getByRole("button", { name: /gift for you/i })).toBeVisible();
  });
});

// ─── Mobile viewport tests ────────────────────────────────────────────────────

test.describe("Claim deep-link (mobile viewport)", () => {
  test.use({ ...devices["iPhone 13"] });

  test("renders error on mobile for invalid token", async ({ page }) => {
    await page.goto(`${BASE_URL}/claim?token=bad`);
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByRole("link", { name: /support/i })).toBeVisible();
  });

  test("renders gift card on mobile for valid token", async ({ page }) => {
    await page.route("**/api/v1/claim/validate*", (route) => {
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            id: "mobile-gift-id",
            senderId: "sender-1",
            recipientPhoneHash: "abc",
            recipientName: "Chidi",
            amountNgn: 10000,
            amountUsdc: "6.0000000",
            unlockAt: new Date(Date.now() + 86_400_000).toISOString(),
            status: "locked",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        }),
      });
    });

    await page.goto(`${BASE_URL}/claim?token=valid-mobile-token`);
    await expect(page.getByRole("button", { name: /gift for you/i })).toBeVisible();
  });
});
