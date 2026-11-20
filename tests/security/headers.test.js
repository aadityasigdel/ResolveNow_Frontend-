import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to parse Netlify _headers file into structured route -> headers map
function parseNetlifyHeaders(content) {
    const lines = content.split(/\r?\n/);
    const routes = {};
    let currentRoute = null;

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) {
            continue;
        }

        // If line does not start with whitespace in original, it is a route path
        if (!rawLine.startsWith(" ") && !rawLine.startsWith("\t") && line.startsWith("/")) {
            currentRoute = line;
            routes[currentRoute] = {};
            continue;
        }

        if (currentRoute) {
            const colonIndex = line.indexOf(":");
            if (colonIndex !== -1) {
                const headerName = line.slice(0, colonIndex).trim();
                const headerValue = line.slice(colonIndex + 1).trim();
                routes[currentRoute][headerName] = headerValue;
            }
        }
    }

    return routes;
}

// Helper to parse Content-Security-Policy string into directive -> sources map
function parseCspDirectives(cspString) {
    const directives = {};
    const parts = cspString.split(";").map((p) => p.trim()).filter(Boolean);

    for (const part of parts) {
        const tokens = part.split(/\s+/);
        const name = tokens[0];
        const values = tokens.slice(1);
        directives[name] = values;
    }

    return directives;
}

describe("P0-E: Netlify Security Headers & CSP (SEC-05)", () => {
    const publicHeadersPath = path.resolve(__dirname, "../../public/_headers");
    const distHeadersPath = path.resolve(__dirname, "../../dist/_headers");
    const netlifyTomlPath = path.resolve(__dirname, "../../netlify.toml");
    const publicRedirectsPath = path.resolve(__dirname, "../../public/_redirects");

    it("public/_headers should exist on disk", () => {
        assert.strictEqual(fs.existsSync(publicHeadersPath), true, "public/_headers must exist");
    });

    const publicHeadersContent = fs.readFileSync(publicHeadersPath, "utf8");
    const parsedRoutes = parseNetlifyHeaders(publicHeadersContent);
    const rootHeaders = parsedRoutes["/*"] || {};

    describe("1. Standard Security Headers Verification", () => {
        it("should enforce X-Frame-Options: DENY", () => {
            assert.strictEqual(
                rootHeaders["X-Frame-Options"],
                "DENY",
                "X-Frame-Options must be DENY to prevent clickjacking"
            );
        });

        it("should enforce X-Content-Type-Options: nosniff", () => {
            assert.strictEqual(
                rootHeaders["X-Content-Type-Options"],
                "nosniff",
                "X-Content-Type-Options must be nosniff to prevent MIME sniffing"
            );
        });

        it("should enforce Referrer-Policy: strict-origin-when-cross-origin", () => {
            assert.strictEqual(
                rootHeaders["Referrer-Policy"],
                "strict-origin-when-cross-origin",
                "Referrer-Policy must be strict-origin-when-cross-origin"
            );
        });

        it("should enforce Permissions-Policy restricting camera and microphone while allowing self geolocation", () => {
            const policy = rootHeaders["Permissions-Policy"];
            assert.ok(policy, "Permissions-Policy must be defined");
            assert.ok(policy.includes("camera=()"), "camera must be disabled");
            assert.ok(policy.includes("microphone=()"), "microphone must be disabled");
            assert.ok(
                policy.includes("geolocation=(self)"),
                "geolocation must be restricted to same-origin for complaint submission"
            );
        });
    });

    describe("2. Content Security Policy (Report-Only) Verification", () => {
        it("should configure Content-Security-Policy-Report-Only and NOT enforce Content-Security-Policy yet", () => {
            assert.ok(
                rootHeaders["Content-Security-Policy-Report-Only"],
                "Must declare Content-Security-Policy-Report-Only for staged rollout"
            );
            assert.strictEqual(
                rootHeaders["Content-Security-Policy"],
                undefined,
                "Content-Security-Policy (enforcing) must NOT be present during Report-Only staging"
            );
        });

        const csp = parseCspDirectives(rootHeaders["Content-Security-Policy-Report-Only"] || "");

        it("should contain all required directives", () => {
            const requiredDirectives = [
                "default-src",
                "script-src",
                "style-src",
                "font-src",
                "img-src",
                "connect-src",
                "frame-src",
                "object-src",
                "base-uri",
                "frame-ancestors",
                "form-action",
            ];

            for (const dir of requiredDirectives) {
                assert.ok(csp[dir], `CSP must contain directive: ${dir}`);
            }
        });

        it("script-src must NOT contain unsafe-inline or unsafe-eval", () => {
            const scriptSrc = csp["script-src"] || [];
            assert.strictEqual(
                scriptSrc.includes("'unsafe-inline'"),
                false,
                "script-src must NOT contain 'unsafe-inline'"
            );
            assert.strictEqual(
                scriptSrc.includes("'unsafe-eval'"),
                false,
                "script-src must NOT contain 'unsafe-eval'"
            );
        });

        it("script-src should restrict external scripts to Google OAuth and Maps APIs only", () => {
            const scriptSrc = csp["script-src"] || [];
            assert.ok(scriptSrc.includes("'self'"));
            assert.ok(scriptSrc.includes("https://accounts.google.com"));
            assert.ok(scriptSrc.includes("https://maps.googleapis.com"));
            assert.ok(scriptSrc.includes("https://*.googleapis.com"));
        });

        it("style-src should allow 'self', Google Fonts, and documented 'unsafe-inline' for Google Maps UI", () => {
            const styleSrc = csp["style-src"] || [];
            assert.ok(styleSrc.includes("'self'"));
            assert.ok(
                styleSrc.includes("'unsafe-inline'"),
                "Google Maps requires 'unsafe-inline' for dynamic map control rendering"
            );
            assert.ok(styleSrc.includes("https://fonts.googleapis.com"));
        });

        it("connect-src should permit only production API, production WebSockets, and Google services", () => {
            const connectSrc = csp["connect-src"] || [];
            assert.ok(connectSrc.includes("'self'"));
            assert.ok(connectSrc.includes("https://resolvenow-lrb8.onrender.com"));
            assert.ok(connectSrc.includes("wss://resolvenow-lrb8.onrender.com"));
            assert.ok(connectSrc.includes("https://accounts.google.com"));
            assert.ok(connectSrc.includes("https://*.googleapis.com"));
        });

        it("connect-src and all CSP directives must NOT contain localhost origins in production", () => {
            for (const [directive, sources] of Object.entries(csp)) {
                for (const src of sources) {
                    assert.strictEqual(
                        src.includes("localhost"),
                        false,
                        `Directive ${directive} must not contain localhost origin: ${src}`
                    );
                    assert.strictEqual(
                        src.includes("127.0.0.1"),
                        false,
                        `Directive ${directive} must not contain 127.0.0.1 origin: ${src}`
                    );
                }
            }
        });

        it("img-src should whitelist self, data:, blob:, Google Maps, Google OAuth avatars, and placeholder", () => {
            const imgSrc = csp["img-src"] || [];
            assert.ok(imgSrc.includes("'self'"));
            assert.ok(imgSrc.includes("data:"));
            assert.ok(imgSrc.includes("blob:"));
            assert.ok(imgSrc.includes("https://maps.googleapis.com"));
            assert.ok(imgSrc.includes("https://maps.gstatic.com"));
            assert.ok(imgSrc.includes("https://*.googleapis.com"));
            assert.ok(imgSrc.includes("https://*.gstatic.com"));
            assert.ok(imgSrc.includes("https://lh3.googleusercontent.com"));
            assert.ok(imgSrc.includes("https://via.placeholder.com"));
        });

        it("frame-src should only permit Google OAuth authentication frame", () => {
            const frameSrc = csp["frame-src"] || [];
            assert.deepStrictEqual(frameSrc, ["'self'", "https://accounts.google.com"]);
        });

        it("strict fallback and isolation directives must be set", () => {
            assert.deepStrictEqual(csp["default-src"], ["'self'"]);
            assert.deepStrictEqual(csp["object-src"], ["'none'"]);
            assert.deepStrictEqual(csp["base-uri"], ["'self'"]);
            assert.deepStrictEqual(csp["frame-ancestors"], ["'none'"]);
            assert.deepStrictEqual(csp["form-action"], ["'self'"]);
        });
    });

    describe("3. SPA Routing & Netlify Configuration Integrity", () => {
        it("public/_redirects must maintain SPA rewrite rule /* -> /index.html 200", () => {
            assert.strictEqual(fs.existsSync(publicRedirectsPath), true);
            const content = fs.readFileSync(publicRedirectsPath, "utf8").trim();
            assert.strictEqual(content, "/* /index.html 200");
        });

        it("netlify.toml must preserve build configuration and SPA rewrite", () => {
            assert.strictEqual(fs.existsSync(netlifyTomlPath), true);
            const tomlContent = fs.readFileSync(netlifyTomlPath, "utf8");
            assert.ok(tomlContent.includes('command = "npm run build"'));
            assert.ok(tomlContent.includes('publish = "dist"'));
            assert.ok(tomlContent.includes('from = "/*"'));
            assert.ok(tomlContent.includes('to = "/index.html"'));
            assert.ok(tomlContent.includes("status = 200"));
        });

        it("should NOT introduce conflicting headers block in netlify.toml", () => {
            const tomlContent = fs.readFileSync(netlifyTomlPath, "utf8");
            assert.strictEqual(
                tomlContent.includes("[[headers]]"),
                false,
                "Headers must be authoritatively configured in public/_headers, not duplicated in netlify.toml"
            );
        });
    });

    describe("4. Build Artifact Emission (_headers in dist/)", () => {
        it("dist/_headers should exist and match public/_headers exactly when built", () => {
            if (fs.existsSync(distHeadersPath)) {
                const distContent = fs.readFileSync(distHeadersPath, "utf8");
                assert.strictEqual(
                    distContent,
                    publicHeadersContent,
                    "dist/_headers must match public/_headers byte-for-byte"
                );
            }
        });
    });
});
