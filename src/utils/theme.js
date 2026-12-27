const THEME_STORAGE_KEY = "rn-theme";
const CUSTOM_THEME_STORAGE_KEY = "rn-custom-theme";

export const THEME_PRESETS = [
    {
        id: "warm",
        name: "Warm Paper",
        description: "Editorial paper & rust",
        preview: {
            app: "#ece7dc",
            surface: "#f6f2e9",
            text: "#12151a",
            accent: "#c1521f",
        },
    },
    {
        id: "dark",
        name: "Midnight Dark",
        description: "Deep navy & crisp contrast",
        preview: {
            app: "#0b1026",
            surface: "#14184b",
            text: "#f8fafc",
            accent: "#c1521f",
        },
    },
    {
        id: "forest",
        name: "Sage Forest",
        description: "Calm civic green & cream",
        preview: {
            app: "#e9efe9",
            surface: "#f4f8f4",
            text: "#14241a",
            accent: "#2f6b47",
        },
    },
    {
        id: "slate",
        name: "Crisp Slate",
        description: "Cool neutral & cobalt",
        preview: {
            app: "#edf1f7",
            surface: "#f8fafc",
            text: "#0f172a",
            accent: "#2563eb",
        },
    },
    {
        id: "custom",
        name: "Custom Theme",
        description: "Pick your own palette",
        preview: null,
    },
];

export const DEFAULT_CUSTOM_THEME = {
    app: "#edf1f7",
    surface: "#f8fafc",
    text: "#0f172a",
    accent: "#2563eb",
    border: "#cbd5e1",
};

const CUSTOM_CSS_VARS = [
    "--surface-app",
    "--surface-raised",
    "--surface-elevated",
    "--surface-sunken",
    "--surface-recessed",
    "--surface-overlay",
    "--surface-hover",
    "--surface-selected",
    "--text-primary",
    "--text-secondary",
    "--text-muted",
    "--text-inverse",
    "--text-link",
    "--border-default",
    "--border-subtle",
    "--border-hover",
    "--border-focus",
    "--control-surface",
    "--control-hover",
    "--table-header",
    "--table-row",
    "--table-hover",
    "--accent-primary",
    "--accent-primary-hover",
    "--accent-selection",
    "--action-primary",
    "--action-primary-hover",
];

function hexToRgb(hex) {
    const clean = (hex || "").replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 18, g: 21, b: 26 };
    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
    };
}

function adjustBrightness(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const toHex = (v) => clamp(v).toString(16).padStart(2, "0");
    return `#${toHex(r + amount)}${toHex(g + amount)}${toHex(b + amount)}`;
}

function isDarkColor(hex) {
    const { r, g, b } = hexToRgb(hex);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5;
}

export function getSavedTheme() {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY) || "slate";
    } catch {
        return "slate";
    }
}

export function getSavedCustomTheme() {
    try {
        const raw = localStorage.getItem(CUSTOM_THEME_STORAGE_KEY);
        if (!raw) return DEFAULT_CUSTOM_THEME;
        return { ...DEFAULT_CUSTOM_THEME, ...JSON.parse(raw) };
    } catch {
        return DEFAULT_CUSTOM_THEME;
    }
}

export function clearCustomThemeVars() {
    const root = document.documentElement;
    CUSTOM_CSS_VARS.forEach((prop) => root.style.removeProperty(prop));
}

export function applyTheme(themeId, customColors = getSavedCustomTheme()) {
    const root = document.documentElement;
    const validIds = new Set(THEME_PRESETS.map((t) => t.id));
    const resolvedId = validIds.has(themeId) ? themeId : "slate";

    root.setAttribute("data-theme", resolvedId);

    try {
        localStorage.setItem(THEME_STORAGE_KEY, resolvedId);
        if (resolvedId === "custom" && customColors) {
            localStorage.setItem(
                CUSTOM_THEME_STORAGE_KEY,
                JSON.stringify(customColors),
            );
        }
    } catch {
        // Ignore storage errors in restricted environments
    }

    if (resolvedId !== "custom") {
        clearCustomThemeVars();
        return;
    }

    const palette = { ...DEFAULT_CUSTOM_THEME, ...customColors };
    const darkBg = isDarkColor(palette.app);
    const darkAccent = isDarkColor(palette.accent);
    const { r: ar, g: ag, b: ab } = hexToRgb(palette.accent);
    const { r: tr, g: tg, b: tb } = hexToRgb(palette.text);

    const recessed = adjustBrightness(palette.surface, darkBg ? 10 : -14);
    const elevated = adjustBrightness(palette.surface, darkBg ? 14 : 6);
    const accentHover = adjustBrightness(palette.accent, darkAccent ? 18 : -18);

    const vars = {
        "--surface-app": palette.app,
        "--surface-raised": palette.surface,
        "--surface-elevated": elevated,
        "--surface-sunken": recessed,
        "--surface-recessed": recessed,
        "--surface-overlay": palette.surface,
        "--surface-hover": `rgba(${ar}, ${ag}, ${ab}, 0.10)`,
        "--surface-selected": `rgba(${ar}, ${ag}, ${ab}, 0.16)`,
        "--text-primary": palette.text,
        "--text-secondary": `rgba(${tr}, ${tg}, ${tb}, 0.75)`,
        "--text-muted": `rgba(${tr}, ${tg}, ${tb}, 0.58)`,
        "--text-inverse": darkBg ? "#12151a" : "#f6f2e9",
        "--text-link": palette.accent,
        "--border-default": palette.border,
        "--border-subtle": adjustBrightness(palette.border, darkBg ? -10 : 12),
        "--border-hover": palette.accent,
        "--border-focus": palette.accent,
        "--control-surface": palette.surface,
        "--control-hover": recessed,
        "--table-header": recessed,
        "--table-row": palette.surface,
        "--table-hover": recessed,
        "--accent-primary": palette.accent,
        "--accent-primary-hover": accentHover,
        "--accent-selection": `rgba(${ar}, ${ag}, ${ab}, 0.18)`,
        "--action-primary": palette.accent,
        "--action-primary-hover": accentHover,
    };

    Object.entries(vars).forEach(([key, value]) => {
        root.style.setProperty(key, value);
    });
}

export function initTheme() {
    const savedTheme = getSavedTheme();
    const savedCustom = getSavedCustomTheme();
    applyTheme(savedTheme, savedCustom);
    return { themeId: savedTheme, customTheme: savedCustom };
}
