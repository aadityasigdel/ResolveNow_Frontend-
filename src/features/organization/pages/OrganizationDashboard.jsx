import { useEffect, useMemo, useState, useCallback } from "react";
import {
    FiBell,
    FiCheckCircle,
    FiChevronLeft,
    FiChevronRight,
    FiClock,
    FiEye,
    FiLayers,
    FiTrendingUp,
    FiXCircle,
} from "react-icons/fi";
import { useSelector } from "react-redux";

import Sidebar from "../../../shared/ui/Sidebar";
import SIDEBAR_MENU from "../../../constants/OrganizationMenu";
import useFetchData from "../../../hooks/FetchData";
import usePatchData from "../../../hooks/PatchData";


const API_URL = import.meta.env.VITE_API_BASE_URL;
const ItemsPerPage = 3;

const FILTER_OPTIONS = [
    { id: "all", label: "All" },
    { id: "recent", label: "Recent" },
    { id: "unread", label: "Unread" },
];

const STAT_CARDS = (data) => [
    {
        key: "total",
        label: "Total Complaints",
        icon: <FiLayers className="text-link text-xl" />,
        value: data.total,
        status: "info",
    },
    {
        key: "pending",
        label: "Pending",
        icon: <FiClock className="text-status-warning-text text-xl" />,
        value: data.pending,
        status: "warning",
    },
    {
        key: "completed",
        label: "Completed",
        icon: <FiCheckCircle className="text-status-success-text text-xl" />,
        value: data.completed,
        status: "success",
    },
    {
        key: "rejected",
        label: "Rejected",
        icon: <FiXCircle className="text-status-danger-text text-xl" />,
        value: data.rejected,
        status: "danger",
    },
    {
        key: "noticed",
        label: "Noticed",
        icon: <FiEye className="text-link text-xl" />,
        value: data.noticed,
        status: "info",
    },
];


function PaginationBar({ page, totalPages, onChange }) {
    if (totalPages <= 1) return null;
    return (
        <div className="mt-6 flex flex-col items-center gap-2">
            <div className="flex items-center gap-1 flex-wrap justify-center">
                <button
                    onClick={() => onChange(page - 1)}
                    disabled={page === 1}
                    className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm
                        bg-control/40 border border-default-border text-secondary
                        hover:bg-status-info hover:border-status-info-border hover:text-primary
                        disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                    <FiChevronLeft /> Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                        <button
                            key={p}
                            onClick={() => onChange(p)}
                            className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all border
                            ${
                                p === page
                                    ? "bg-status-info border-status-info-border text-primary shadow-lg"
                                    : "bg-control/40 border-default-border text-secondary hover:bg-status-info hover:border-status-info-border hover:text-primary"
                            }`}
                        >
                            {p}
                        </button>
                    ),
                )}

                <button
                    onClick={() => onChange(page + 1)}
                    disabled={page === totalPages}
                    className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm
                        bg-control/40 border border-default-border text-secondary
                        hover:bg-status-info hover:border-status-info-border hover:text-primary
                        disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                    Next <FiChevronRight />
                </button>
            </div>
            <p className="text-xs text-muted">
                Page {page} of {totalPages}
            </p>
        </div>
    );
}


export default function OrganizationDashboard() {
    const token = useSelector((state) => state.auth.token);

    const {
        fetchData: fetchStats,
        result: statsResult,
        responseError: statsError,
        loading: statsLoading,
    } = useFetchData();
    const { fetchData: fetchNotifications, result: notifResult } =
        useFetchData();
    const { patchData } = usePatchData();

    useEffect(() => {
        if (!token) return;
        fetchNotifications(`${API_URL}/api/notification/list`, token);
        fetchStats(`${API_URL}/org/dashboard/stats`, token);
    }, [fetchNotifications, fetchStats, token]);

    const [notifications, setNotifications] = useState([]);
    const [activeMenu, setActiveMenu] = useState("Dashboard");
    const [activeFilter, setActiveFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [notifPage, setNotifPage] = useState(1);
    const [markingAsRead, setMarkingAsRead] = useState(new Set());

    const handleMarkAsRead = useCallback(
        async (id) => {
            const target = notifications.find((n) => n.id === id);
            if (!target || target.read || markingAsRead.has(id)) return;

            setMarkingAsRead((prev) => new Set(prev).add(id));
            setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
            );

            try {
                await patchData(`${API_URL}/api/notification/${id}/read`, {}, token);
            } catch (error) {
                console.error("Failed to mark notification as read:", error);
                setNotifications((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, read: false } : n)),
                );
            } finally {
                setMarkingAsRead((prev) => {
                    const next = new Set(prev);
                    next.delete(id);
                    return next;
                });
            }
        },
        [notifications, markingAsRead, patchData, token],
    );

    useEffect(() => {
        if (notifResult?.data) {
            setNotifications(
                notifResult.data.map((n) => ({
                    id: n.notification_id,
                    title: n.type.replace(/_/g, " ").toUpperCase(),
                    description: n.message,
                    date: new Date(n.created_at).toISOString().split("T")[0],
                    read: n.is_read,
                })),
            );
        }
    }, [notifResult]);

    const filteredNotifications = useMemo(() => {
        return notifications.filter((n) => {
            const matchesSearch =
                !searchQuery ||
                n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                n.description.toLowerCase().includes(searchQuery.toLowerCase());

            if (activeFilter === "unread") return matchesSearch && !n.read;
            if (activeFilter === "recent") {
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                return matchesSearch && new Date(n.date) > sevenDaysAgo;
            }
            return matchesSearch;
        });
    }, [notifications, activeFilter, searchQuery]);

    useEffect(() => {
        setNotifPage(1);
    }, [activeFilter, searchQuery]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredNotifications.length / ItemsPerPage),
    );
    const pagedNotifs = filteredNotifications.slice(
        (notifPage - 1) * ItemsPerPage,
        notifPage * ItemsPerPage,
    );



    return (
        <div data-theme="dark" className="flex min-h-screen bg-app text-primary font-ui">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Organization"
            />

            <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
            
                    <header className="mb-8">
                        <h1 className="text-3xl lg:text-4xl font-bold">
                            Complaint Dashboard
                        </h1>
                        <p className="text-sm text-muted mt-2 flex items-center gap-2">
                            <span className="w-1 h-1 bg-link rounded-full" />
                            Manage and monitor complaints in real-time
                        </p>
                    </header>

                    <section className="mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-status-info rounded-lg">
                                <FiTrendingUp className="text-status-info-text text-xl" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                Organization Metrics
                            </h2>
                            <div className="flex-1 h-px bg-gradient-to-r from-default-border to-transparent ml-4" />
                        </div>

                        {statsLoading ? (
                            <div className="flex items-center gap-2 text-muted">
                                <div className="w-4 h-4 border-2 border-status-info-border border-t-transparent rounded-full animate-spin" />
                                Loading organization metrics...
                            </div>
                        ) : statsError ? (
                            <p className="text-status-danger-text">{statsError}</p>
                        ) : statsResult?.success && statsResult?.data ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                                {STAT_CARDS(statsResult.data).map((stat) => (
                                    <div
                                        key={stat.key}
                                        className="relative p-6 rounded-2xl bg-elevated/40 backdrop-blur-sm border border-default-border hover:border-status-info-border transition-all overflow-hidden"
                                    >
                                        <div className="relative flex justify-between items-start">
                                            <div>
                                                <p className="text-sm text-muted mb-2">
                                                    {stat.label}
                                                </p>
                                                <p className="text-3xl font-bold text-primary">
                                                    {stat.value}
                                                </p>
                                            </div>
                                            <div className="p-3 rounded-xl bg-control/40 border border-default-border">
                                                {stat.icon}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted">No stats available</p>
                        )}
                    </section>

                    <section className="mb-8 p-6 rounded-2xl bg-elevated/40 backdrop-blur-sm border border-default-border">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                        
                            <div className="flex flex-wrap gap-2">
                                {FILTER_OPTIONS.map((f) => (
                                    <button
                                        key={f.id}
                                        onClick={() => setActiveFilter(f.id)}
                                        className={`px-4 py-2 rounded-lg text-sm transition
                                            ${
                                                activeFilter === f.id
                                                    ? "bg-status-info border border-status-info-border"
                                                    : "bg-control/40 border border-default-border hover:border-status-info-border"
                                            }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>

                           
                            <input
                                type="text"
                                placeholder="Search notifications..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-1 px-4 py-2 bg-control/40 border border-default-border rounded-lg
                                    focus:outline-none focus:ring-2 focus:ring-status-info-border"
                            />
                        </div>
                    </section>

                    <section className="p-6 rounded-2xl bg-elevated/40 backdrop-blur-sm border border-default-border">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold">
                                Recent Notifications
                            </h3>
                            <span className="text-sm text-muted">
                                {filteredNotifications.length} result
                                {filteredNotifications.length !== 1 ? "s" : ""}
                            </span>
                        </div>

                        {filteredNotifications.length === 0 ? (
                            <div className="py-12 text-center">
                                <FiBell className="text-muted text-4xl mx-auto mb-3" />
                                <p className="text-muted">
                                    No notifications found
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {pagedNotifs.map((n) => (
                                    <div
                                        key={`notif-${n.id}`}
                                        className={`p-5 rounded-xl border transition-all
                                            ${
                                                n.read
                                                    ? "bg-control/30 border-default-border"
                                                    : "bg-status-info border-status-info-border"
                                            }`}
                                    >
                                        <div className="flex justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm">
                                                    {n.title}
                                                </h4>
                                                <p className="text-muted text-sm mt-0.5">
                                                    {n.description}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2 shrink-0">
                                                <span className="text-xs text-muted">
                                                    {n.date}
                                                </span>
                                                {!n.read && (
                                                    <button
                                                        onClick={() => handleMarkAsRead(n.id)}
                                                        disabled={markingAsRead.has(n.id)}
                                                        className={`text-xs px-2 py-1 rounded transition-all
                                                            ${markingAsRead.has(n.id)
                                                                ? "text-status-info-text/50 cursor-not-allowed bg-status-info/5"
                                                                : "text-status-info-text hover:opacity-80 hover:bg-status-info/10 active:scale-95"
                                                            }`}
                                                    >
                                                        {markingAsRead.has(n.id) ? "..." : "Mark read"}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <PaginationBar
                            page={notifPage}
                            totalPages={totalPages}
                            onChange={setNotifPage}
                        />
                    </section>
                </div>
            </main>
        </div>
    );
}
