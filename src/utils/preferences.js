export const PREFS_KEY = "rn-preferences";

export const DEFAULT_PREFS = {
    compactFeed: false,
    reducedMotion: false,
    complaintUpdates: true,
    friendAlerts: true,
    messageAlerts: true,
};

export function loadPrefs() {
    try {
        const raw = localStorage.getItem(PREFS_KEY);
        return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
    } catch {
        return DEFAULT_PREFS;
    }
}

export function applyPreferences(prefs) {
    const root = document.documentElement;
    if (prefs.compactFeed) root.setAttribute("data-density", "compact");
    else root.removeAttribute("data-density");
    if (prefs.reducedMotion) root.setAttribute("data-reduced-motion", "true");
    else root.removeAttribute("data-reduced-motion");
}
