/**
 * File validation utility for ResolveNow
 * Enforces client-side guardrails for image uploads:
 * 1. Maximum file size (5 MB UX boundary)
 * 2. MIME type whitelist (JPEG, PNG, WebP)
 * 3. File magic-number signature inspection (JPEG: FF D8 FF, PNG: 89 50 4E 47 0D 0A 1A 0A, WebP: RIFF....WEBP)
 *
 * Note: Client-side validation improves user experience and saves bandwidth.
 * Backend server validation remains strictly mandatory.
 */

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_MIME_TYPES = Object.freeze([
    "image/jpeg",
    "image/png",
    "image/webp",
]);

/**
 * Inspects file magic numbers to verify image header authenticity
 * @param {Blob|File} file
 * @returns {Promise<boolean>}
 */
export async function verifyImageSignature(file) {
    if (!file || typeof file.slice !== "function") {
        return false;
    }

    try {
        const slice = file.slice(0, 12);
        const arrayBuffer = await slice.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);

        if (bytes.length < 3) {
            return false;
        }

        // JPEG: FF D8 FF
        if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
            return true;
        }

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if (
            bytes.length >= 8 &&
            bytes[0] === 0x89 &&
            bytes[1] === 0x50 &&
            bytes[2] === 0x4e &&
            bytes[3] === 0x47 &&
            bytes[4] === 0x0d &&
            bytes[5] === 0x0a &&
            bytes[6] === 0x1a &&
            bytes[7] === 0x0a
        ) {
            return true;
        }

        // WebP: RIFF (bytes 0-3) + WEBP (bytes 8-11)
        if (
            bytes.length >= 12 &&
            bytes[0] === 0x52 && // R
            bytes[1] === 0x49 && // I
            bytes[2] === 0x46 && // F
            bytes[3] === 0x46 && // F
            bytes[8] === 0x57 && // W
            bytes[9] === 0x45 && // E
            bytes[10] === 0x42 && // B
            bytes[11] === 0x50 // P
        ) {
            return true;
        }

        return false;
    } catch {
        return false;
    }
}

/**
 * Validates an image file before upload
 * @param {File|Blob} file
 * @returns {Promise<{ valid: boolean, error?: string }>}
 */
export async function validateImageFile(file) {
    if (!file) {
        return { valid: false, error: "Please select an image file." };
    }

    if (file.size > MAX_FILE_SIZE) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        return {
            valid: false,
            error: `File size (${sizeMb} MB) exceeds the 5 MB limit. Please select a smaller image.`,
        };
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return {
            valid: false,
            error: "Unsupported file type. Only JPEG, PNG, and WebP images are allowed.",
        };
    }

    const isValidSignature = await verifyImageSignature(file);
    if (!isValidSignature) {
        return {
            valid: false,
            error: "Corrupted or invalid image file. Header signatures do not match a valid image.",
        };
    }

    return { valid: true };
}
