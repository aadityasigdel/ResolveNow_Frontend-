import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";

import SIDEBAR_MENU from "../../../constants/OrganizationMenu";
import OrgComplaintTable from "../ui/OrgComplaintTable";
import Sidebar from "../../../shared/ui/Sidebar";
import Button from "../../../shared/ui/Button";
import Modal from "../../../shared/ui/Modal";
import usePostData from "../../../hooks/PostData";

const API_URL = import.meta.env.VITE_API_BASE_URL;
const PAGE_SIZE = 5;
const SEARCH_DEBOUNCE_MS = 300;
const STATUSES = ["Posted", "Noticed", "Declined", "Pending", "Resolved"];

export default function OrgComplaintManagement() {
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);
    const organizationId = user?.user_id;
    const uid = useId();

    const { postData, result, responseError, loading } = usePostData();

    const [actionLoading, setActionLoading] = useState(null);
    const [activeMenu, setActiveMenu] = useState("complaints");
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [dialog, setDialog] = useState(null); // { type: "mark" | "decline", complaintId, userId }
    const [declineReason, setDeclineReason] = useState("");

    const loadComplaints = useCallback(
        () =>
            postData(
                `${API_URL}/org/complaints/all`,
                {
                    organization_id: organizationId,
                    page,
                    limit: PAGE_SIZE,
                    search: searchTerm,
                    status: statusFilter,
                },
                token,
            ),
        [postData, organizationId, page, searchTerm, statusFilter, token],
    );

    useEffect(() => {
        if (!token || !organizationId) return undefined;
        const timeoutId = setTimeout(loadComplaints, SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [loadComplaints, token, organizationId, page, searchTerm, statusFilter]);

    useEffect(() => {
        if (responseError) toast.error(responseError);
    }, [responseError]);

    const complaints = useMemo(() => result?.complaints || [], [result]);
    const totalPages = result?.totalPages || 1;
    const totalItems = result?.total || 0;

    const closeDialog = () => {
        setDialog(null);
        setDeclineReason("");
    };

    const runAction = async (url, body, failureMessage) => {
        setActionLoading(dialog.complaintId);
        try {
            const success = await postData(url, body, token);
            if (success) await loadComplaints();
        } catch {
            toast.error(failureMessage);
        } finally {
            setActionLoading(null);
            closeDialog();
        }
    };

    const confirmMark = () =>
        runAction(
            `${API_URL}/org/report/mark`,
            { reportId: dialog.complaintId, userId: dialog.userId },
            "Failed to mark complaint",
        );

    const confirmDecline = () => {
        if (!declineReason.trim()) return;
        runAction(
            `${API_URL}/org/report/decline`,
            { reportId: dialog.complaintId, reason: declineReason },
            "Failed to decline complaint",
        );
    };

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("");
        setPage(1);
    };

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Organization"
            />

            {dialog?.type === "mark" && (
                <Modal
                    title="Confirm Action"
                    onClose={closeDialog}
                    actions={
                        <>
                            <Button variant="secondary" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button onClick={confirmMark}>Confirm</Button>
                        </>
                    }
                >
                    <p className="modal-text">Are you sure you want to mark this complaint as Noticed?</p>
                </Modal>
            )}

            {dialog?.type === "decline" && (
                <Modal
                    title="Decline Complaint"
                    onClose={closeDialog}
                    actions={
                        <>
                            <Button variant="secondary" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button variant="danger" onClick={confirmDecline} disabled={!declineReason.trim()}>
                                Confirm Decline
                            </Button>
                        </>
                    }
                >
                    <label htmlFor={`${uid}-reason`} className="sr-only">
                        Reason for declining
                    </label>
                    <textarea
                        id={`${uid}-reason`}
                        value={declineReason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        placeholder="Enter reason for declining..."
                        rows={4}
                        className="form-control resize-none"
                    />
                </Modal>
            )}

            <main className="dashboard-main">
                <div className="dashboard-container">
                    <h1 className="page-title">Organization Complaints</h1>

                    <section className="panel panel-body" aria-label="Filters">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            <label htmlFor={`${uid}-search`} className="sr-only">
                                Search by title
                            </label>
                            <input
                                id={`${uid}-search`}
                                type="search"
                                placeholder="Search by title..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setPage(1);
                                }}
                                className="form-control flex-1"
                            />

                            <label htmlFor={`${uid}-status`} className="sr-only">
                                Status
                            </label>
                            <select
                                id={`${uid}-status`}
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="form-control md:w-auto"
                            >
                                <option value="">All Status</option>
                                {STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>

                            <Button variant="secondary" onClick={clearFilters}>
                                Clear
                            </Button>
                        </div>

                        <p className="mt-4 text-sm text-secondary">
                            Showing {complaints.length} of {totalItems} total results
                        </p>
                    </section>

                    {complaints.length > 0 ? (
                        <div className="panel overflow-x-auto">
                            <OrgComplaintTable
                                complaints={complaints}
                                onMark={(complaintId, userId) => setDialog({ type: "mark", complaintId, userId })}
                                onDecline={(complaintId) => setDialog({ type: "decline", complaintId })}
                                disabled={actionLoading}
                            />
                        </div>
                    ) : (
                        !loading && (
                            <div className="panel empty-state">
                                <p className="text-lg">No complaints found.</p>
                            </div>
                        )
                    )}

                    {totalItems > 0 && (
                        <nav className="flex flex-col items-center gap-4" aria-label="Complaint pages">
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page === 1 || loading}
                                >
                                    Previous
                                </Button>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => setPage(p)}
                                            aria-current={p === page ? "page" : undefined}
                                            className={`pager-page ${p === page ? "pager-page--active" : ""}`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages || loading}
                                >
                                    Next
                                </Button>
                            </div>
                            <p className="meta-text">
                                Page {page} of {totalPages}
                            </p>
                        </nav>
                    )}
                </div>
            </main>
        </div>
    );
}
