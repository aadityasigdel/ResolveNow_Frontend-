import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { IoMdArrowRoundBack } from "react-icons/io";
import useFetchData from "../../../hooks/FetchData.js";
import { toast } from "react-hot-toast";

import UserCard from "../ui/AdminLayout/User/Userdetails/UserCard.jsx";

export default function UserDetails() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, responseError, loading } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`,
                token,
            );
        }
    }, [fetchData, userId, token]);

    const user = useMemo(() => {
        if (!result) return null;
        return result.user || result.data || result;
    }, [result]);
    const role = user?.role;

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    return (
        <div data-theme="dark" className="dashboard-shell">
            <main className="dashboard-main">
            <div className="dashboard-container">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
                    <div className="flex items-center gap-4">
                    <button type="button" onClick={() => navigate(-1)} className="icon-button p-2" aria-label="Back to user management">
                        <IoMdArrowRoundBack aria-hidden="true" />
                    </button>
                    <div><p className="eyebrow">ADMIN / USER MANAGEMENT</p><h1 className="page-title">User profile</h1><p className="page-subtitle">Review account identity, access, and verification context.</p></div>
                    </div>
                    {user && <span className="meta-text">Record #{user.user_id || user.id}</span>}
                </header>

                {loading && (
                    <p className="empty-state" role="status">
                        Loading user...
                    </p>
                )}

                {user && !loading && !responseError && (
                    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
                        <UserCard user={user} onEdit={() => navigate(`/admin/${role}/user/edit/${userId}`)} />
                        <aside className="space-y-6">
                            <section className="panel panel-body">
                                <p className="eyebrow">ACCESS SNAPSHOT</p>
                                <div className="mt-4 space-y-4">
                                    <div className="flex items-center justify-between"><span className="text-secondary">Account</span><span className={`status-pill ${user.is_active === false ? "status-pill--danger" : "status-pill--success"}`}>{user.is_active === false ? "Inactive" : "Active"}</span></div>
                                    <div className="flex items-center justify-between"><span className="text-secondary">Login access</span><span className={`status-pill ${user.is_blocked ? "status-pill--danger" : "status-pill--success"}`}>{user.is_blocked ? "Blocked" : "Allowed"}</span></div>
                                    <div className="flex items-center justify-between"><span className="text-secondary">Role</span><span className="font-medium capitalize text-primary">{user.role}</span></div>
                                </div>
                            </section>
                            <section className="panel panel-body bg-control">
                                <p className="eyebrow">ADMIN NOTE</p>
                                <p className="text-secondary text-sm leading-relaxed mt-3">Role changes and verification decisions are recorded in the admin audit log.</p>
                            </section>
                        </aside>
                    </div>
                )}
            </div>
            </main>
        </div>
    );
}
