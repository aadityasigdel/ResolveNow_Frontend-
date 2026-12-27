import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import Sidebar from "../../../shared/ui/Sidebar";
import Button from "../../../shared/ui/Button";
import useFetchData from "../../../hooks/FetchData";
import { resolveAvatar } from "../../../utils/avatar";

export default function AdminSettings() {
    const token = useSelector((state) => state.auth.token);
    const userId = useSelector((state) => state.auth.user?.user_id);
    const navigate = useNavigate();

    const [activeMenu, setActiveMenu] = useState("Settings");
    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token && userId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`, token);
        }
    }, [fetchData, token, userId]);

    const user = result?.user || result?.data;

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            <main className="dashboard-main">
                <div className="dashboard-container">
                    <header>
                        <h1 className="page-title">Profile Settings</h1>
                        <p className="page-subtitle">Manage your personal information and account details.</p>
                    </header>

                    {loading && (
                        <div className="flex items-center justify-center py-20" role="status" aria-live="polite">
                            <div className="spinner" />
                            <span className="sr-only">Loading profile</span>
                        </div>
                    )}

                    {responseError && (
                        <div className="alert-danger" role="alert">
                            {responseError}
                        </div>
                    )}

                    {user && (
                        <>
                            <section className="panel panel-body--lg">
                                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                                    <div className="relative">
                                        <img
                                            src={resolveAvatar(user.avatar)}
                                            alt={`${user.name}'s avatar`}
                                            className="avatar-lg"
                                        />
                                        <span className="presence-dot" aria-hidden="true" />
                                    </div>

                                    <div className="flex-1 text-center md:text-left">
                                        <h2 className="font-display text-2xl font-semibold text-primary">{user.name}</h2>
                                        <p className="text-secondary">{user.email}</p>

                                        <div className="mt-4 flex flex-wrap gap-4 justify-center md:justify-start">
                                            <div className="inset-box">Contact: {user.contact_number || "Not set"}</div>
                                            <div className="inset-box">Address: {user.address || "Not set"}</div>
                                        </div>
                                    </div>

                                    <Button onClick={() => navigate("/EditUser")}>Edit Profile</Button>
                                </div>
                            </section>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <section className="panel panel-body lg:col-span-2">
                                    <h3 className="section-title">About</h3>
                                    <p className="text-secondary leading-relaxed">
                                        {user.bio || "No bio provided yet."}
                                    </p>
                                </section>

                                <section className="panel panel-body">
                                    <h3 className="section-title">Account Info</h3>
                                    <dl className="space-y-4">
                                        <div className="kv-row">
                                            <dt className="kv-label">Role</dt>
                                            <dd className="capitalize">{user.role || "Admin"}</dd>
                                        </div>
                                        <div className="kv-row">
                                            <dt className="kv-label">Member Since</dt>
                                            <dd>
                                                {user.created_at
                                                    ? new Date(user.created_at).toLocaleDateString()
                                                    : "N/A"}
                                            </dd>
                                        </div>
                                    </dl>
                                </section>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
