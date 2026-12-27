import { Settings as SettingsIcon, UserPen } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../widgets/navigation/Navbar";
import SecuritySettingsForm from "../ui/EditUser/SecuritySettingsForm";
import AccountActionsSettings from "../ui/Settings/AccountActionsSettings";
import PreferencesSettings from "../ui/Settings/PreferencesSettings";
import ThemeSettings from "../ui/Settings/ThemeSettings";

export default function Settings() {
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);
    const navigate = useNavigate();

    return (
        <div className="app-shell">
            <Navbar />

            <div className="page-container--narrow">
                <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="icon-badge w-14 h-14 rounded-2xl">
                            <SettingsIcon className="h-7 w-7" />
                        </div>
                        <div>
                            <h1 className="page-title text-2xl sm:text-3xl">
                                Settings
                            </h1>
                            <p className="page-subtitle mt-1 text-sm">
                                Manage your account security and preferences
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/EditUser")}
                        className="btn btn-secondary"
                    >
                        <UserPen className="h-4 w-4" />
                        Edit Profile
                    </button>
                </div>

                {user && (
                    <div className="panel panel-body mb-8">
                        <h2 className="section-title mb-4">Account Overview</h2>
                        <div className="space-y-3 text-sm">
                            <div className="kv-row divider-b pb-2">
                                <span className="kv-label">Name</span>
                                <span className="text-primary font-medium">
                                    {user.name || "Not set"}
                                </span>
                            </div>
                            <div className="kv-row divider-b pb-2">
                                <span className="kv-label">Email</span>
                                <span className="text-primary">
                                    {user.email || "Not set"}
                                </span>
                            </div>
                            <div className="kv-row">
                                <span className="kv-label">Role</span>
                                <span className="text-primary capitalize">
                                    {user.role || "user"}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                <ThemeSettings />

                <PreferencesSettings />

                <SecuritySettingsForm token={token} />

                <AccountActionsSettings />
            </div>
        </div>
    );
}
