import { useEffect, useMemo, useState } from "react";
import {
    FiAlertCircle,
    FiBell,
    FiCheckCircle,
    FiClock,
    FiTrendingUp,
    FiUsers,
} from "react-icons/fi";
import { useSelector } from "react-redux";

import Sidebar from "../../../shared/ui/Sidebar";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import StatsCard from "../ui/AdminLayout/AdminDasbhoard/StatsCard";
import NotificationsList from "../ui/AdminLayout/NotificationsList";
import useFetchData from "../../../hooks/FetchData";

export default function AdminDashboard() {
    const token = useSelector((state) => state.auth.token);
    const [activeMenu, setActiveMenu] = useState("Dashboard");

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData(
                import.meta.env.VITE_API_BASE_URL + "/admin/dashboard",
                token,
            );
        }
    }, [fetchData, token]);

    const statsData = useMemo(() => {
        if (!result?.stats) return [];

        const s = result.stats;

        return [
            {
                id: 1,
                label: "Monthly Complaints",
                value: s.monthlyComplaints?.value ?? 0,
                change: s.monthlyComplaints?.change ?? 0,
                trend: s.monthlyComplaints?.trend || [],
                icon: FiAlertCircle,
                status: "danger",
            },
            {
                id: 2,
                label: "Monthly Users",
                value: s.monthlyUsers?.value ?? 0,
                change: s.monthlyUsers?.change ?? 0,
                trend: s.monthlyUsers?.trend || [],
                icon: FiUsers,
                status: "info",
            },
            {
                id: 3,
                label: "Daily Complaints",
                value: s.dailyComplaints?.value ?? 0,
                change: 0,
                trend: s.dailyComplaints?.trend || [],
                icon: FiClock,
                status: "warning",
            },
            {
                id: 4,
                label: "Resolved Issues",
                value: s.resolvedIssues?.value ?? 0,
                change: 0,
                trend: s.resolvedIssues?.trend || [],
                icon: FiCheckCircle,
                status: "success",
            },
        ];
    }, [result]);
    const notifications = useMemo(
        () => result?.recentNotifications?.slice(0, 5) || [],
        [result],
    );

    const summaryMetrics = useMemo(() => {
        if (!statsData.length) return null;

        const totalComplaints = statsData[0].value + statsData[2].value;
        const avgChange =
            statsData
                .filter((s) => s.change !== 0)
                .reduce((acc, curr) => acc + curr.change, 0) /
            statsData.filter((s) => s.change !== 0).length;

        return { totalComplaints, avgChange };
    }, [statsData]);

    return (
        <div data-theme="dark" className="min-h-screen bg-app text-primary font-ui">
            <div className="flex">
                <Sidebar
                    menuItems={SIDEBAR_MENU}
                    activeMenu={activeMenu}
                    onMenuClick={setActiveMenu}
                    headerText="Admin"
                />

                <main className="flex-1 p-6 lg:p-8">
                    <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold">
                                Dashboard Overview
                            </h1>
                            <p className="text-sm text-muted mt-2 flex items-center gap-2">
                                <span className="w-1 h-1 bg-link rounded-full"></span>
                                Monitor system performance in real-time
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            {summaryMetrics && (
                                <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-raised/50 rounded-full border border-default-border">
                                    <div className="flex items-center gap-1">
                                        <span className="text-sm text-muted">
                                            Total:
                                        </span>
                                        <span className="font-semibold">
                                            {summaryMetrics.totalComplaints}
                                        </span>
                                    </div>
                                    <div className="w-px h-4 bg-default-border"></div>
                                    <div className="flex items-center gap-1">
                                        <FiTrendingUp className="text-link text-sm" />
                                        <span className="text-sm text-muted">
                                            Avg:
                                        </span>
                                        <span
                                            className={`font-semibold ${summaryMetrics.avgChange >= 0 ? "text-status-success-text" : "text-status-danger-text"}`}
                                        >
                                            {summaryMetrics.avgChange > 0
                                                ? "+"
                                                : ""}
                                            {summaryMetrics.avgChange.toFixed(
                                                1,
                                            )}
                                            %
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </header>

                    <section className="mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-status-info rounded-lg">
                                <FiTrendingUp className="text-status-info-text text-xl" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                Platform Metrics
                            </h2>
                            <div className="flex-1 h-px bg-gradient-to-r from-default-border to-transparent ml-4"></div>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map((i) => (
                                    <div
                                        key={i}
                                        className="h-32 bg-raised/50 rounded-xl animate-pulse"
                                    ></div>
                                ))}
                            </div>
                        ) : responseError ? (
                            <div className="p-8 bg-status-danger border border-status-danger-border rounded-xl text-center">
                                <FiAlertCircle className="text-status-danger-text text-4xl mx-auto mb-3" />
                                <p className="text-status-danger-text">
                                    Failed to load dashboard data
                                </p>
                                <button
                                    onClick={() =>
                                        fetchData(
                                            import.meta.env.VITE_API_BASE_URL +
                                                "/admin/dashboard",
                                            token,
                                        )
                                    }
                                    className="mt-3 px-4 py-2 bg-status-danger-border/20 hover:bg-status-danger-border/30 rounded-lg text-sm transition-colors"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {statsData.map((stat) => (
                                    <StatsCard key={stat.id} {...stat} />
                                ))}
                            </div>
                        )}
                    </section>

                    <section>
                        <div className="p-6 rounded-2xl bg-elevated/40 backdrop-blur-sm border border-default-border">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-link rounded-full"></span>
                                    Recent Activity
                                </h3>
                                {notifications.length > 0 && (
                                    <span className="text-xs text-muted">
                                        Last 3 notifications
                                    </span>
                                )}
                            </div>

                            {loading ? (
                                <div className="space-y-3">
                                    {[1, 2, 3].map((i) => (
                                        <div
                                            key={i}
                                            className="h-16 bg-control/30 rounded-lg animate-pulse"
                                        ></div>
                                    ))}
                                </div>
                            ) : notifications.length > 0 ? (
                                <NotificationsList
                                    notifications={notifications}
                                    maxItems={3}
                                />
                            ) : (
                                <div className="py-8 text-center">
                                    <div className="w-12 h-12 bg-control/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <FiBell className="text-muted text-xl" />
                                    </div>
                                    <p className="text-muted">
                                        No recent notifications
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}
