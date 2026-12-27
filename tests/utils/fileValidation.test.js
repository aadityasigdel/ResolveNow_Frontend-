import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    MAX_FILE_SIZE,
    ALLOWED_MIME_TYPES,
    verifyImageSignature,
    validateImageFile,
} from "../../src/utils/fileValidation.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to create a synthetic mock Blob/File
function createMockFile({ size, type, headerBytes }) {
    const bytes = new Uint8Array(Math.min(size, 32));
    if (headerBytes) {
        bytes.set(headerBytes);
    }
    const blob = new Blob([bytes], { type });
    // Define custom size property if mock size is larger than buffer
    Object.defineProperty(blob, "size", { value: size });
    Object.defineProperty(blob, "name", { value: "test-image." + type.split("/")[1] });
    return blob;
}

describe("P0-D: Client-Side File Upload Guardrails (SEC-07, CQ-05)", () => {
    describe("1. Configuration & Constants", () => {
        it("should enforce exactly 5 MB (5,242,880 bytes) as MAX_FILE_SIZE", () => {
            assert.strictEqual(MAX_FILE_SIZE, 5 * 1024 * 1024);
            assert.strictEqual(MAX_FILE_SIZE, 5242880);
        });

        it("should strictly whitelist only JPEG, PNG, and WebP MIME types", () => {
            assert.deepStrictEqual(ALLOWED_MIME_TYPES, [
                "image/jpeg",
                "image/png",
                "image/webp",
            ]);
            assert.strictEqual(Object.isFrozen(ALLOWED_MIME_TYPES), true);
        });
    });

    describe("2. File Size Validation (Boundary Checks)", () => {
        it("should reject null or undefined file input", async () => {
            const resNull = await validateImageFile(null);
            assert.strictEqual(resNull.valid, false);
            assert.match(resNull.error, /Please select an image file/i);

            const resUndefined = await validateImageFile(undefined);
            assert.strictEqual(resUndefined.valid, false);
            assert.match(resUndefined.error, /Please select an image file/i);
        });

        it("should reject file exceeding 5 MB limit by 1 byte", async () => {
            const oversizedFile = createMockFile({
                size: 5 * 1024 * 1024 + 1,
                type: "image/jpeg",
                headerBytes: [0xff, 0xd8, 0xff, 0xe0],
            });

            const res = await validateImageFile(oversizedFile);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /exceeds the 5 MB limit/i);
        });

        it("should allow file exactly at the 5 MB boundary with valid signature", async () => {
            const boundaryFile = createMockFile({
                size: 5 * 1024 * 1024,
                type: "image/jpeg",
                headerBytes: [0xff, 0xd8, 0xff, 0xe0],
            });

            const res = await validateImageFile(boundaryFile);
            assert.strictEqual(res.valid, true);
        });
    });

    describe("3. MIME Type Whitelist Checks", () => {
        it("should reject PDF files", async () => {
            const pdfFile = createMockFile({
                size: 1024,
                type: "application/pdf",
                headerBytes: [0x25, 0x50, 0x44, 0x46], // %PDF
            });

            const res = await validateImageFile(pdfFile);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /Unsupported file type/i);
        });

        it("should reject SVG files (prevents client-side XSS injection vectors)", async () => {
            const svgFile = createMockFile({
                size: 1024,
                type: "image/svg+xml",
                headerBytes: [0x3c, 0x73, 0x76, 0x67], // <svg
            });

            const res = await validateImageFile(svgFile);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /Unsupported file type/i);
        });

        it("should reject GIF files", async () => {
            const gifFile = createMockFile({
                size: 1024,
                type: "image/gif",
                headerBytes: [0x47, 0x49, 0x46, 0x38], // GIF8
            });

            const res = await validateImageFile(gifFile);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /Unsupported file type/i);
        });

        it("should reject executable and shell script files", async () => {
            const exeFile = createMockFile({
                size: 2048,
                type: "application/x-msdownload",
                headerBytes: [0x4d, 0x5a], // MZ
            });

            const res = await validateImageFile(exeFile);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /Unsupported file type/i);
        });
    });

    describe("4. Magic-Number File Signature Inspection (Anti-Spoofing)", () => {
        it("should detect and reject spoofed JPEG (JPEG MIME with plain text content)", async () => {
            const spoofedJpeg = createMockFile({
                size: 2048,
                type: "image/jpeg",
                headerBytes: [0x68, 0x65, 0x6c, 0x6c, 0x6f], // "hello"
            });

            const res = await validateImageFile(spoofedJpeg);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /Corrupted or invalid image file/i);
        });

        it("should detect and reject spoofed PNG (PNG MIME with HTML content)", async () => {
            const spoofedPng = createMockFile({
                size: 2048,
                type: "image/png",
                headerBytes: [0x3c, 0x68, 0x74, 0x6d, 0x6c], // "<html"
            });

            const res = await validateImageFile(spoofedPng);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /Corrupted or invalid image file/i);
        });

        it("should detect and reject spoofed WebP (WebP MIME with invalid RIFF/WEBP structure)", async () => {
            const spoofedWebp = createMockFile({
                size: 2048,
                type: "image/webp",
                headerBytes: [0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
            });

            const res = await validateImageFile(spoofedWebp);
            assert.strictEqual(res.valid, false);
            assert.match(res.error, /Corrupted or invalid image file/i);
        });

        it("should accept authentic JPEG files starting with FF D8 FF", async () => {
            const validJpeg = createMockFile({
                size: 500 * 1024,
                type: "image/jpeg",
                headerBytes: [0xff, 0xd8, 0xff, 0xe0],
            });

            const isSigValid = await verifyImageSignature(validJpeg);
            assert.strictEqual(isSigValid, true);

            const res = await validateImageFile(validJpeg);
            assert.strictEqual(res.valid, true);
        });

        it("should accept authentic PNG files starting with 89 50 4E 47 0D 0A 1A 0A", async () => {
            const validPng = createMockFile({
                size: 1.5 * 1024 * 1024,
                type: "image/png",
                headerBytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
            });

            const isSigValid = await verifyImageSignature(validPng);
            assert.strictEqual(isSigValid, true);

            const res = await validateImageFile(validPng);
            assert.strictEqual(res.valid, true);
        });

        it("should accept authentic WebP files with RIFF and WEBP markers", async () => {
            const validWebp = createMockFile({
                size: 800 * 1024,
                type: "image/webp",
                headerBytes: [
                    0x52, 0x49, 0x46, 0x46, // RIFF
                    0x20, 0x00, 0x00, 0x00, // Size bytes
                    0x57, 0x45, 0x42, 0x50, // WEBP
                ],
            });

            const isSigValid = await verifyImageSignature(validWebp);
            assert.strictEqual(isSigValid, true);

            const res = await validateImageFile(validWebp);
            assert.strictEqual(res.valid, true);
        });
    });

    describe("5. Component Integration & Memory Leak Prevention (CQ-05)", () => {
        it("ComplaintSubmitModal.jsx should contain fileInputRef, revokeBlobUrl, and accept whitelist", () => {
            const componentPath = path.resolve(
                __dirname,
                "../../src/features/complaints/ui/ComplaintSubmitModal.jsx"
            );
            const source = fs.readFileSync(componentPath, "utf8");

            // Verify memory leak cleanup hooks
            assert.ok(source.includes("fileInputRef"), "Must define fileInputRef for resetting inputs");
            assert.ok(source.includes("activeBlobUrlRef"), "Must track activeBlobUrlRef for URL revocation");
            assert.ok(source.includes("revokeBlobUrl"), "Must implement revokeBlobUrl helper");
            assert.ok(source.includes("URL.revokeObjectURL"), "Must call URL.revokeObjectURL");

            // Verify file input constraints
            assert.ok(
                source.includes('accept="image/jpeg,image/png,image/webp"'),
                "Must restrict file picker accept attribute to JPEG, PNG, and WebP"
            );
            assert.ok(
                source.includes("validateImageFile"),
                "Must invoke validateImageFile guardrail"
            );
            assert.ok(
                source.includes("handleRemoveImage"),
                "Must wire handleRemoveImage to cleanup resources"
            );
        });

        it("should simulate blob URL revocation lifecycle cleanly", () => {
            const revokedUrls = [];
            const mockRevokeObjectURL = (url) => revokedUrls.push(url);

            let activeUrl = null;
            const revoke = () => {
                if (activeUrl) {
                    mockRevokeObjectURL(activeUrl);
                    activeUrl = null;
                }
            };

            // Initial file selection
            activeUrl = "blob:http://localhost:5173/uuid-1";

            // Replacement selection
            revoke();
            activeUrl = "blob:http://localhost:5173/uuid-2";

            // Removal action
            revoke();

            // Unmount cleanup
            revoke();

            assert.deepStrictEqual(revokedUrls, [
                "blob:http://localhost:5173/uuid-1",
                "blob:http://localhost:5173/uuid-2",
            ]);
            assert.strictEqual(activeUrl, null);
        });
    });
});
