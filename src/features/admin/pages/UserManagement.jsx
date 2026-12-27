import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useDynamicFetchData from "../../../hooks/DynamicFetchData.js";
import usePutData from "../../../hooks/PutData.js";
import Sidebar from "../../../shared/ui/Sidebar.jsx";
import Button from "../../../shared/ui/Button.jsx";
import UserTable from "../ui/AdminLayout/User/UserTable.jsx";

const PAGE_SIZE = 7;
const SEARCH_DEBOUNCE_MS = 300;

export default function UserManagement() {
    const token = useSelector((state) => state.auth.token);
    const currentUser = useSelector((state) => state.auth.user);

    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [pendingRoleChange, setPendingRoleChange] = useState(null);

    useEffect(() => {
        if (!pendingRoleChange) return undefined;
        const closeOnEscape = (event) => {
            if (event.key === "Escape") setPendingRoleChange(null);
        };
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", closeOnEscape);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [pendingRoleChange]);

    const { putData, loading: saving } = usePutData();
    const { fetchData: fetchUsers, result: usersData, loading, responseError } = useDynamicFetchData();

    const loadUsers = useCallback((pageToLoad = 1) => {
        const queryParams = new URLSearchParams({
            page: pageToLoad,
            limit: PAGE_SIZE,
        });

        if (search) queryParams.append("search", search);
        if (roleFilter) queryParams.append("role", roleFilter);

        fetchUsers({
            url: `${import.meta.env.VITE_API_BASE_URL}/admin/user?${queryParams.toString()}`,
            token: token,
        });
    }, [fetchUsers, roleFilter, search, token]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            loadUsers(1);
        }, SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [loadUsers]);

    useEffect(() => {
        if (usersData?.success) {
            setUsers(usersData.users || []);
            const pagination = usersData.pagination || {};
            setCurrentPage(pagination.currentPage || 1);
            setTotalPages(pagination.totalPages || 1);
            setTotalItems(pagination.totalItems || 0);
            setError(null);
        } else if (usersData && !usersData.success) {
            setError(usersData.message || "Failed to load users");
        }
    }, [usersData]);

    useEffect(() => {
        if (responseError) {
            setError(responseError);
        }
    }, [responseError]);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            loadUsers(page);
        }
    };

    const handleRoleChange = async (id, newRole, user) => {
        const roleLabel = newRole === "organization" ? "Organization" : newRole === "admin" ? "Administrator" : "Citizen";
        setPendingRoleChange({ id, newRole, user, roleLabel });
    };

    const confirmRoleChange = async () => {
        if (!pendingRoleChange) return;
        const { id, newRole } = pendingRoleChange;
        setPendingRoleChange(null);

        const response = await putData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/${id}/role`,
            { role: newRole },
            token,
        );

        if (response?.success) {
            toast.success(
                newRole === "organization"
                    ? "Role changed. Organization verification is now required."
                    : "User role updated successfully",
            );
        } else {
            toast.error(response?.message || response?.error || "Failed to update user role");
            return;
        }

        loadUsers(currentPage);
    };

    const handleToggleBlock = async (id, shouldBlock) => {
        const response = await putData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/user/${id}/block`,
            { isBlocked: shouldBlock },
            token,
        );

        if (response?.success) {
            toast.success(shouldBlock ? "User blocked successfully" : "User unblocked successfully");
        } else {
            toast.error(response?.message || response?.error || "Failed to update block status");
            return;
        }

        loadUsers(currentPage);
    };

    const clearFilters = () => {
        setSearch("");
        setRoleFilter("");
        setCurrentPage(1);
    };

    const roles = ["user", "organization", "admin"];

    const hasFilters = search || roleFilter;
    const displayUsers = users;

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />

            <main className="dashboard-main">
                <div className="dashboard-container">
                    <h1 className="page-title">User Management</h1>

                    <section className="panel panel-body" aria-label="Filters">
                        <div className="toolbar">
                            <label htmlFor="user-search" className="sr-only">
                                Search users
                            </label>
                            <input
                                id="user-search"
                                type="search"
                                placeholder="Search by name, email or username..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="form-control flex-1 min-w-48"
                            />

                            <label htmlFor="user-role" className="sr-only">
                                Role
                            </label>
                            <select
                                id="user-role"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="form-control w-auto min-w-36 capitalize"
                            >
                                <option value="">All Roles</option>
                                {roles.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
                            </select>

                            {hasFilters && (
                                <Button variant="danger" onClick={clearFilters}>
                                    Clear All
                                </Button>
                            )}
                        </div>

                        {hasFilters && !loading && (
                            <p className="mt-2 text-sm text-secondary">
                                Found {totalItems} total users matching filters
                            </p>
                        )}
                    </section>

                    {loading && users.length === 0 && (
                        <p className="empty-state" role="status">
                            Loading users...
                        </p>
                    )}

                    {error && (
                        <div className="text-center" role="alert">
                            <p className="text-status-danger-text">Error: {error}</p>
                            <Button className="mt-4" onClick={() => loadUsers(1)}>
                                Try Again
                            </Button>
                        </div>
                    )}

                    {!loading && !error && displayUsers.length === 0 && (
                        <div className="empty-state">
                            <p>No users found</p>
                            {hasFilters && (
                                <Button className="mt-2" onClick={clearFilters}>
                                    Clear Filters
                                </Button>
                            )}
                        </div>
                    )}

                    {!error && displayUsers.length > 0 && (
                        <div className="panel overflow-x-auto">
                            <UserTable
                                users={displayUsers}
                                onSwitch={handleRoleChange}
                                onToggleBlock={handleToggleBlock}
                                currentUserId={currentUser?.user_id}
                                disabled={saving}
                            />
                        </div>
                    )}

                    {pendingRoleChange && (
                        <div className="modal-overlay" role="presentation" onMouseDown={() => setPendingRoleChange(null)}>
                            <div className="modal-backdrop" />
                            <section className="modal-panel--themed" role="dialog" aria-modal="true" aria-labelledby="role-confirm-title" onMouseDown={(event) => event.stopPropagation()}>
                                <div className="flex items-start gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-status-warning text-status-warning-text text-lg">!</div>
                                    <div>
                                        <h2 id="role-confirm-title" className="text-xl font-semibold text-primary">Confirm role change</h2>
                                        <p className="mt-2 text-sm text-secondary">You are changing access for <strong className="text-primary">{pendingRoleChange.user?.name}</strong>.</p>
                                    </div>
                                </div>
                                <div className="mt-5 rounded-xl border border-border bg-control p-4 text-sm">
                                    <div className="flex justify-between gap-4"><span className="text-secondary">Current role</span><strong className="capitalize text-primary">{pendingRoleChange.user?.role}</strong></div>
                                    <div className="mt-3 flex justify-between gap-4"><span className="text-secondary">New role</span><strong className="capitalize text-primary">{pendingRoleChange.roleLabel}</strong></div>
                                </div>
                                <p className="mt-4 text-sm leading-relaxed text-secondary">{pendingRoleChange.newRole === "organization" ? "The account will require administrator verification before it can receive citizen complaints." : "This change takes effect immediately and may change what the account can access."}</p>
                                <div className="mt-6 flex justify-end gap-3">
                                    <Button variant="secondary" onClick={() => setPendingRoleChange(null)}>Cancel</Button>
                                    <Button onClick={confirmRoleChange}>Confirm change</Button>
                                </div>
                            </section>
                        </div>
                    )}

                    {totalItems > 0 && (
                        <nav className="flex flex-col items-center gap-4" aria-label="User pages">
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1 || loading}
                                >
                                    Previous
                                </Button>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => handlePageChange(p)}
                                            aria-current={p === currentPage ? "page" : undefined}
                                            className={`pager-page ${p === currentPage ? "pager-page--active" : ""}`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage >= totalPages || loading}
                                >
                                    Next
                                </Button>
                            </div>
                            <p className="meta-text">
                                Page {currentPage} of {totalPages} ({totalItems} users)
                            </p>
                        </nav>
                    )}
                </div>
            </main>
        </div>
    );
}
