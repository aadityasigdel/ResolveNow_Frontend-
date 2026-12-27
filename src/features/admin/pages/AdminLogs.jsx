import { useEffect, useState } from "react";
import { FiActivity, FiChevronLeft, FiChevronRight, FiClock, FiInfo, FiSearch, FiUser } from "react-icons/fi";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useFetchData from "../../../hooks/FetchData";
import Sidebar from "../../../shared/ui/Sidebar";

const PAGE_SIZE = 6;
const SKELETON_ROWS = 5;

const ACTION_STATUS = [
    { match: "DELETE", className: "status-pill--danger" },
    { match: "CREATE", className: "status-pill--success" },
    { match: "UPDATE", className: "status-pill--warning" },
];

const getActionClass = (action = "") =>
    ACTION_STATUS.find(({ match }) => action.includes(match))?.className ?? "status-pill--info";

const formatDate = (dateString) =>
    new Date(dateString).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

export default function AdminLogs() {
    const token = useSelector((state) => state.auth.token);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const { fetchData, result, loading } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/logs?page=${page}&limit=${PAGE_SIZE}`, token);
        }
    }, [fetchData, token, page]);

    const logs = result?.logs || [];
    const totalPages = result?.pagination?.totalPages || 1;
    const query = searchTerm.toLowerCase();

    const filteredLogs = logs.filter((log) =>
        [log?.action, log?.details, log?.admin_name].some((field) => (field || "").toLowerCase().includes(query)),
    );

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar menuItems={SIDEBAR_MENU} activeMenu="Logs" headerText="Admin" />

            <main className="dashboard-main">
                <header className="page-header">
                    <h1 className="page-title">Audit Logs</h1>
                    <p className="page-subtitle">Track all administrative actions across the system</p>
                </header>

                <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="search-field">
                        <FiSearch className="search-field-icon" aria-hidden="true" />
                        <input
                            type="search"
                            aria-label="Search audit logs"
                            placeholder="Search actions, details or admins..."
                            className="search-field-input"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="pager">
                        <button
                            type="button"
                            aria-label="Previous page"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="pager-button"
                        >
                            <FiChevronLeft />
                        </button>
                        <span className="pager-label">
                            Page {page} of {totalPages}
                        </span>
                        <button
                            type="button"
                            aria-label="Next page"
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="pager-button"
                        >
                            <FiChevronRight />
                        </button>
                    </div>
                </div>

                <div className="panel">
                    <div className="overflow-x-auto">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th scope="col">Timestamp</th>
                                    <th scope="col">Admin</th>
                                    <th scope="col">Action</th>
                                    <th scope="col">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    Array.from({ length: SKELETON_ROWS }, (_, i) => (
                                        <tr key={i}>
                                            <td colSpan={4}>
                                                <div className="skeleton-bar" />
                                            </td>
                                        </tr>
                                    ))
                                ) : filteredLogs.length > 0 ? (
                                    filteredLogs.map((log) => (
                                        <tr key={log.log_id} className="group">
                                            <td>
                                                <div className="flex items-center gap-2 text-secondary">
                                                    <FiClock className="text-accent" aria-hidden="true" />
                                                    {formatDate(log.created_at)}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex flex-col">
                                                    <span className="font-medium flex items-center gap-2">
                                                        <FiUser className="text-accent" aria-hidden="true" />
                                                        {log.admin_name}
                                                    </span>
                                                    <span className="cell-meta ml-6">{log.admin_email}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-pill ${getActionClass(log.action)}`}>
                                                    <FiActivity aria-hidden="true" />
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td>
                                                <p className="text-secondary line-clamp-1 group-hover:line-clamp-none">
                                                    {log.details}
                                                </p>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="empty-state">
                                            <div className="flex flex-col items-center gap-3">
                                                <FiInfo className="text-4xl opacity-30" aria-hidden="true" />
                                                <p>No audit logs found matching your criteria</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
