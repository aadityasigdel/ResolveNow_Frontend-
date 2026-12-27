import { Sliders } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { applyPreferences, loadPrefs, PREFS_KEY } from "../../../../utils/preferences";

export default function PreferencesSettings() {
    const [prefs, setPrefs] = useState(() => loadPrefs());

    useEffect(() => {
        applyPreferences(prefs);
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
        } catch {
            // Ignore storage errors
        }
    }, [prefs]);

    const toggle = (key, label) => {
        const nextValue = !prefs[key];
        setPrefs((prev) => ({ ...prev, [key]: nextValue }));
        toast.success(`${label} ${nextValue ? "enabled" : "disabled"}`);
    };

    const items = [
        {
            key: "compactFeed",
            label: "Compact Layout",
            description: "Tighter card spacing in feeds and lists",
        },
        {
            key: "reducedMotion",
            label: "Reduce Motion",
            description: "Minimize transitions and animations across the app",
        },
        {
            key: "complaintUpdates",
            label: "Complaint Status Alerts",
            description: "Show alerts when your reported issues change status",
        },
        {
            key: "friendAlerts",
            label: "Friend Request Alerts",
            description: "Notify when someone sends or accepts a friend request",
        },
        {
            key: "messageAlerts",
            label: "Message Alerts",
            description: "Show incoming chat message notifications",
        },
    ];

    return (
        <div className="panel mb-8">
            <div className="px-8 pt-8 pb-6 divider-b flex items-center gap-3">
                <div className="title-icon p-2.5 rounded-xl">
                    <Sliders className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="section-title text-xl mb-0">
                        Preferences & Accessibility
                    </h2>
                    <p className="text-secondary text-sm mt-1">
                        Customize layout density, motion, and alert preferences
                    </p>
                </div>
            </div>

            <div className="p-8 divide-y divide-border-subtle">
                {items.map((item) => {
                    const enabled = Boolean(prefs[item.key]);
                    return (
                        <div
                            key={item.key}
                            className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                        >
                            <div>
                                <p className="text-primary font-medium text-sm">
                                    {item.label}
                                </p>
                                <p className="meta-text mt-0.5">
                                    {item.description}
                                </p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={enabled}
                                aria-label={item.label}
                                onClick={() => toggle(item.key, item.label)}
                                className={`toggle-switch shrink-0 ${
                                    enabled
                                        ? "toggle-switch--on"
                                        : "toggle-switch--off"
                                }`}
                            >
                                <span className="toggle-thumb" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
