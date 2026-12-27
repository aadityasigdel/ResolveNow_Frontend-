import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FaBell, FaChevronLeft, FaChevronRight, FaCircle } from "react-icons/fa";
import { IoMdCheckmarkCircle } from "react-icons/io";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import useFetchData from "../../../hooks/FetchData";
import usePatchData from "../../../hooks/PatchData";
import Navbar from "../../../widgets/navigation/Navbar";

const API_URL = import.meta.env.VITE_API_BASE_URL + "";
const PAGE_SIZE = 8;


function Pagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return null;

    const pages = [];
    const delta = 1; 
    const left = Math.max(2, currentPage - delta);
    const right = Math.min(totalPages - 1, currentPage + delta);

    pages.push(1);
    if (left > 2) pages.push("...");
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push("...");
    if (totalPages > 1) pages.push(totalPages);

    return (
        <div className="flex items-center justify-center gap-1 mt-8 flex-wrap">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="pager-button flex items-center gap-1 px-3 py-2 text-sm font-medium border border-border bg-control"
            >
                <FaChevronLeft className="text-xs" /> Prev
            </button>

            {pages.map((p, idx) =>
                p === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-muted select-none">
                        …
                    </span>
                ) : (
                    <button
                        key={p}
                        onClick={() => onPageChange(p)}
                        className={`pager-page ${
                            p === currentPage ? "pager-page--active" : ""
                        }`}
                    >
                        {p}
                    </button>
                )
            )}

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="pager-button flex items-center gap-1 px-3 py-2 text-sm font-medium border border-border bg-control"
            >
                Next <FaChevronRight className="text-xs" />
            </button>
        </div>
    );
}


export default function Notification() {
    const { fetchData, result, loading, responseError } = useFetchData();
    const { patchData } = usePatchData();
    const token = useSelector((state) => state.auth.token);

    const [filter, setFilter] = useState("all");
    const [items, setItems] = useState([]);
    const [markingAsRead, setMarkingAsRead] = useState(new Set());
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    
    useEffect(() => {
        if (!token) return;
        const socket = io(API_URL, { auth: { token } });
        socket.on("new-notification", (data) => {
            setItems((prev) => [data, ...prev]);
            setTotalCount((c) => c + 1);
        });
        return () => socket.disconnect();
    }, [token]);

  
    const loadPage = useCallback(
        (page) => {
            if (token) {
                fetchData(
                    `${API_URL}/api/notification/list?page=${page}&limit=${PAGE_SIZE}`,
                    token,
                );
            }
        },
        [token, fetchData],
    );

    useEffect(() => { loadPage(1); }, [loadPage, token]);

    useEffect(() => {
        if (responseError) {
            toast.error("Unable to load notifications right now. Please try again shortly.");
        }
    }, [responseError]);

    useEffect(() => {
        if (result?.data) {
            setItems(result.data);
            setTotalPages(result.totalPages ?? 1);
            setTotalCount(result.total ?? result.data.length);
            setCurrentPage(result.page ?? 1);
        }
    }, [result]);

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;
        window.scrollTo({ top: 0, behavior: "smooth" });
        loadPage(page);
    };

    const { unreadCount, readCount, filteredItems } = useMemo(() => {
        const unread = items.filter((n) => !n.is_read).length;
        const read = items.filter((n) => n.is_read).length;
        const filtered = items.filter((n) => {
            if (filter === "unread") return !n.is_read;
            if (filter === "read") return n.is_read;
            return true;
        });
        return { unreadCount: unread, readCount: read, filteredItems: filtered };
    }, [items, filter]);

    const handleMarkAsRead = useCallback(
        async (id) => {
            const target = items.find((i) => i.notification_id === id);
            if (!target || target.is_read || markingAsRead.has(id)) return;

            setMarkingAsRead((prev) => new Set(prev).add(id));
            setItems((prev) =>
                prev.map((item) =>
                    item.notification_id === id ? { ...item, is_read: true } : item,
                ),
            );

            try {
                await patchData(`${API_URL}/api/notification/${id}/read`, {}, token);
            } catch {
                setItems((prev) =>
                    prev.map((item) =>
                        item.notification_id === id ? { ...item, is_read: false } : item,
                    ),
                );
            } finally {
                setMarkingAsRead((prev) => {
                    const next = new Set(prev);
                    next.delete(id);
                    return next;
                });
            }
        },
        [items, markingAsRead, patchData, token],
    );

   
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const diffMs = Date.now() - date;
        const mins = Math.floor(diffMs / 60000);
        const hours = Math.floor(mins / 60);
        const days = Math.floor(hours / 24);

        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    const SkeletonRows = () => (
        <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton-bar h-20 rounded-xl" />
            ))}
        </div>
    );

    return (
        <div className="app-shell flex flex-col">
            <Navbar />

            <div className="page-container--narrow w-full p-4 md:p-6">
                <div className="panel panel-body mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="icon-badge">
                                <FaBell className="text-xl" />
                            </div>
                            <div>
                                <h1 className="page-title text-2xl">Notifications</h1>
                                <p className="text-secondary text-sm">
                                    {totalCount} total
                                    {unreadCount > 0 && (
                                        <span className="ml-2 status-pill status-pill--info">
                                            {unreadCount} unread on this page
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="tab-group">
                            {[
                                { key: "all", label: "All", count: items.length },
                                { key: "unread", label: "Unread", count: unreadCount },
                                { key: "read", label: "Read", count: readCount },
                            ].map(({ key, label, count }) => (
                                <button
                                    key={key}
                                    onClick={() => setFilter(key)}
                                    className={`tab ${filter === key ? "tab--active" : ""}`}
                                >
                                    {label}{" "}
                                    <span className="ml-1 opacity-80">({count})</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {loading ? (
                    <SkeletonRows />
                ) : (
                    <div className="space-y-3">
                        {filteredItems.map((item) => (
                            <div
                                key={item.notification_id}
                                className={`group list-item border border-border ${
                                    item.is_read ? "" : "list-item--highlight shadow-md"
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="pt-1">
                                        {item.is_read ? (
                                            <IoMdCheckmarkCircle className="text-link/70 text-lg" />
                                        ) : (
                                            <FaCircle className="text-link text-xs animate-pulse" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                            <span
                                                className={`status-pill ${
                                                    item.is_read
                                                        ? "status-pill--neutral"
                                                        : "status-pill--info"
                                                }`}
                                            >
                                                {item.type.replace(/_/g, " ").toUpperCase()}
                                            </span>
                                            {!item.is_read && (
                                                <span className="status-pill status-pill--info">
                                                    NEW
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-primary mb-2 leading-relaxed">{item.message}</p>

                                        <div className="flex items-center justify-between">
                                            <span className="meta-text">
                                                {formatDate(item.created_at)}
                                            </span>

                                            {!item.is_read && (
                                                <button
                                                    onClick={() => handleMarkAsRead(item.notification_id)}
                                                    disabled={markingAsRead.has(item.notification_id)}
                                                    className={`text-xs transition-opacity cursor-pointer ${
                                                        markingAsRead.has(item.notification_id)
                                                            ? "text-muted cursor-not-allowed"
                                                            : "text-link hover:underline opacity-0 group-hover:opacity-100"
                                                    }`}
                                                >
                                                    {markingAsRead.has(item.notification_id)
                                                        ? "Marking…"
                                                        : "Mark as read"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && filteredItems.length === 0 && (
                    <div className="empty-state py-16">
                        <FaBell className="text-muted text-3xl mx-auto mb-4" />
                        <h3 className="text-primary text-xl font-semibold mb-2">No notifications</h3>
                        <p className="text-secondary">
                            {filter === "all" ? "You're all caught up!" : `No ${filter} notifications on this page.`}
                        </p>
                    </div>
                )}

                {!loading && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                )}

                {!loading && totalPages > 1 && (
                    <p className="meta-text text-center mt-3">
                        Page {currentPage} of {totalPages} · {totalCount} total notifications
                    </p>
                )}
            </div>
        </div>
    );
}
