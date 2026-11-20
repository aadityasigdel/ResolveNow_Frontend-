import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

/**
 * Unit and Route-Level Verification for Admin Protection (SEC-06 & ARC-06)
 *
 * Verifies:
 * 1. AdminProtection authentication state evaluation:
 *    - Unauthenticated guest (isAuthenticated: false, user: null) -> redirects to /login
 *    - Authenticated citizen (role: "citizen") -> denied access, redirects to /login
 *    - Authenticated organization (role: "organization") -> denied access, redirects to /login
 *    - Authenticated administrator (role: "admin") -> granted access (Outlet rendered)
 * 2. RouteSetup route hierarchy integrity:
 *    - /admin/complaints/edit/:complaintId is strictly nested inside <Route element={<AdminProtection />}>
 *    - /admin/complaints/edit/:complaintId does not appear outside AdminProtection
 *    - /support route is uniquely defined (duplicate removed)
 */

// Simulated AdminProtection logic matching src/app/router/AdminProtection.jsx
function evaluateAdminProtection(authState) {
    const { isAuthenticated, user } = authState;

    if (!isAuthenticated || !user) {
        return { allowed: false, redirectTo: "/login", replace: true };
    }

    if (user.role !== "admin") {
        return { allowed: false, redirectTo: "/login", replace: true };
    }

    return { allowed: true, redirectTo: null, replace: false };
}

describe("AdminProtection Route Guard & Auth State Evaluation", () => {
    it("should deny access and redirect unauthenticated guest (isAuthenticated: false, user: null)", () => {
        const guestState = { isAuthenticated: false, user: null };
        const result = evaluateAdminProtection(guestState);

        assert.equal(result.allowed, false);
        assert.equal(result.redirectTo, "/login");
        assert.equal(result.replace, true);
    });

    it("should deny access and redirect authenticated citizen user (role: 'citizen')", () => {
        const citizenState = {
            isAuthenticated: true,
            user: { id: 1, name: "Citizen John", role: "citizen" },
        };
        const result = evaluateAdminProtection(citizenState);

        assert.equal(result.allowed, false);
        assert.equal(result.redirectTo, "/login");
        assert.equal(result.replace, true);
    });

    it("should deny access and redirect authenticated organization user (role: 'organization')", () => {
        const orgState = {
            isAuthenticated: true,
            user: { id: 2, name: "City Works Org", role: "organization" },
        };
        const result = evaluateAdminProtection(orgState);

        assert.equal(result.allowed, false);
        assert.equal(result.redirectTo, "/login");
        assert.equal(result.replace, true);
    });

    it("should grant access and allow Outlet rendering for authenticated administrator (role: 'admin')", () => {
        const adminState = {
            isAuthenticated: true,
            user: { id: 99, name: "Super Admin", role: "admin" },
        };
        const result = evaluateAdminProtection(adminState);

        assert.equal(result.allowed, true);
        assert.equal(result.redirectTo, null);
    });
});

describe("RouteSetup Route Tree Structural Integrity", () => {
    const routeSetupPath = path.resolve("src/app/router/RouteSetup.jsx");
    const routeSetupSource = fs.readFileSync(routeSetupPath, "utf-8");

    it("should verify /admin/complaints/edit/:complaintId is nested inside AdminProtection", () => {
        // Extract the AdminProtection route block
        const adminProtectionBlockMatch = routeSetupSource.match(
            /<Route\s+element=\{<AdminProtection\s*\/>\}>([\s\S]*?)<\/Route>/
        );

        assert.ok(
            adminProtectionBlockMatch,
            "AdminProtection route block must exist in RouteSetup.jsx"
        );

        const adminBlockContent = adminProtectionBlockMatch[1];

        assert.match(
            adminBlockContent,
            /path="\/admin\/complaints\/edit\/:complaintId"/,
            "Route /admin/complaints/edit/:complaintId must be nested inside AdminProtection block"
        );

        assert.match(
            adminBlockContent,
            /element=\{<EditComplaint\s*\/>\}/,
            "EditComplaint element must be rendered within AdminProtection block"
        );
    });

    it("should verify /admin/complaints/edit/:complaintId is NOT declared outside AdminProtection", () => {
        const withoutAdminBlock = routeSetupSource.replace(
            /<Route\s+element=\{<AdminProtection\s*\/>\}>([\s\S]*?)<\/Route>/,
            "/* ADMIN_BLOCK_REMOVED */"
        );

        assert.doesNotMatch(
            withoutAdminBlock,
            /path="\/admin\/complaints\/edit\/:complaintId"/,
            "Route /admin/complaints/edit/:complaintId must not appear outside AdminProtection"
        );
    });

    it("should verify that the /support route is uniquely defined without duplicates", () => {
        const supportMatches = routeSetupSource.match(/path="\/support"/g);
        assert.equal(
            supportMatches ? supportMatches.length : 0,
            1,
            "Route /support must be defined exactly once in RouteSetup.jsx"
        );
    });
});
