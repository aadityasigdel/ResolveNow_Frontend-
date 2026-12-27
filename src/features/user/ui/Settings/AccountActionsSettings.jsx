import { ExternalLink, LogOut, ShieldCheck } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../../../../app/store/AuthSlice";

export default function AccountActionsSettings() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    return (
        <div className="panel mt-8">
            <div className="px-8 pt-8 pb-6 divider-b flex items-center gap-3">
                <div className="title-icon p-2.5 rounded-xl">
                    <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="section-title text-xl mb-0">
                        Privacy, Legal & Session
                    </h2>
                    <p className="text-secondary text-sm mt-1">
                        Review platform policies, get help, or sign out
                    </p>
                </div>
            </div>

            <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Link
                        to="/privacypolicy"
                        className="btn btn-secondary justify-between"
                    >
                        <span>Privacy Policy</span>
                        <ExternalLink className="h-4 w-4 text-muted" />
                    </Link>
                    <Link
                        to="/termsservice"
                        className="btn btn-secondary justify-between"
                    >
                        <span>Terms of Service</span>
                        <ExternalLink className="h-4 w-4 text-muted" />
                    </Link>
                    <Link
                        to="/support"
                        className="btn btn-secondary justify-between"
                    >
                        <span>Help & Support</span>
                        <ExternalLink className="h-4 w-4 text-muted" />
                    </Link>
                </div>

                <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-primary font-medium text-sm">
                            Sign out of ResolveNow
                        </p>
                        <p className="meta-text mt-0.5">
                            End your current session on this device
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="btn btn-danger"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
