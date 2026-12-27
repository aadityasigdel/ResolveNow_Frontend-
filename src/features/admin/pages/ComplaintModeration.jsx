import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useFetchData from "../../../hooks/DynamicFetchData";
import usePatchData from "../../../hooks/PatchData";
import Sidebar from "../../../shared/ui/Sidebar";
import Button from "../../../shared/ui/Button";

const STATUS_OPTIONS = ["open", "confirmed", "all"];
const PAGE_SIZE = 10;
const COLUMNS = ["Complaint", "Reason", "Severity", "Status", "Action"];
const DECISIONS = [
    { decision: "warning_only", label: "Warning", variant: "warning" },
    { decision: "confirm_hide", label: "Hide", variant: "secondary" },
    { decision: "confirm_remove", label: "Remove", variant: "danger" },
];

const DetailRow = ({ label, children }) => (
    <p>
        <span className="text-secondary">{label}:</span> {children}
    </p>
);

export default function ComplaintModeration() {
    const token = useSelector((state) => state.auth.token);
    const [searchParams, setSearchParams] = useSearchParams();
    const userIdFilter = searchParams.get("userId");
    const uid = useId();

    const [statusFilter, setStatusFilter] = useState("open");
    const [page, setPage] = useState(1);
    const [flags, setFlags] = useState([]);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: PAGE_SIZE,
    });

    const [selectedFlagId, setSelectedFlagId] = useState(null);
    const [selectedFlag, setSelectedFlag] = useState(null);
    const [resolutionNote, setResolutionNote] = useState("");

    const { fetchData, loading, responseError } = useFetchData();
    const { fetchData: fetchFlagDetail, loading: detailLoading } = useFetchData();
    const { patchData, loading: deciding, responseError: patchError } = usePatchData();

    const queueUrl = useMemo(() => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(PAGE_SIZE),
            status: statusFilter,
        });
        if (userIdFilter) params.set("userId", userIdFilter);
        return `${import.meta.env.VITE_API_BASE_URL}/admin/flags?${params.toString()}`;
    }, [page, statusFilter, userIdFilter]);

    const loadFlags = useCallback(async () => {
        const res = await fetchData({ url: queueUrl, token });
        if (!res) return;

        setFlags(res.flags || []);
        setPagination((previous) => res.pagination || previous);
    }, [fetchData, queueUrl, token]);

    const loadFlagDetail = async (flagId) => {
        setSelectedFlagId(flagId);
        const res = await fetchFlagDetail({
            url: `${import.meta.env.VITE_API_BASE_URL}/admin/flags/${flagId}`,
            token,
        });
        setSelectedFlag(res?.success && res.flag ? res.flag : null);
    };

    useEffect(() => {
        loadFlags();
    }, [loadFlags]);

    useEffect(() => {
        if (responseError) toast.error(responseError);
    }, [responseError]);

    useEffect(() => {
        if (patchError) toast.error(patchError);
    }, [patchError]);

    const handleDecision = async (decision) => {
        if (!selectedFlagId) return;

        const res = await patchData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/flags/${selectedFlagId}/decision`,
            { decision, resolutionNote },
            token,
        );

        if (!res?.success) return;

        toast.success("Moderation action applied");
        setResolutionNote("");
        await loadFlagDetail(selectedFlagId);
        await loadFlags();
    };

    const totalPages = pagination.totalPages || 1;

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />

            <main className="dashboard-main">
                <div className="dashboard-container">
                    <header>
                        <h1 className="page-title">Complaint Moderation</h1>
                        <p className="page-subtitle">Review flagged complaints and apply moderation decisions.</p>
                    </header>

                    <div className="toolbar">
                        <label htmlFor={`${uid}-status`} className="sr-only">
                            Flag status
                        </label>
                        <select
                            id={`${uid}-status`}
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                            className="form-control w-auto min-w-40 capitalize"
                        >
                            {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                    {s === "all" ? "All statuses" : s}
                                </option>
                            ))}
                        </select>

                        <p className="text-sm text-secondary">{pagination.totalItems || 0} flags found</p>
                        {userIdFilter && (
                            <button type="button" className="status-pill status-pill--info" onClick={() => setSearchParams({})}>Filtered to user #{userIdFilter} · Clear</button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        <section className="panel lg:col-span-3">
                            <div className="overflow-x-auto">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            {COLUMNS.map((column) => (
                                                <th key={column} scope="col">
                                                    {column}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {flags.map((flag) => (
                                            <tr key={flag.flag_id}>
                                                <td className="max-w-56 truncate">
                                                    {flag.complaint_title || `Complaint #${flag.complaint_id}`}
                                                </td>
                                                <td>{flag.reason_code}</td>
                                                <td>{flag.severity_score}</td>
                                                <td className="capitalize">{flag.status}</td>
                                                <td>
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => loadFlagDetail(flag.flag_id)}
                                                    >
                                                        Review
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {!loading && flags.length === 0 && <p className="empty-state">No flags in this queue.</p>}
                        </section>

                        <section className="panel panel-body lg:col-span-2">
                            <h2 className="section-title">Flag Details</h2>

                            {!selectedFlag && !detailLoading && (
                                <p className="text-sm text-secondary">
                                    Select a flag to review details and take action.
                                </p>
                            )}

                            {detailLoading && (
                                <p className="text-sm text-secondary" role="status">
                                    Loading details...
                                </p>
                            )}

                            {selectedFlag && (
                                <div className="space-y-3 text-sm">
                                    <DetailRow label="Flag ID">#{selectedFlag.flag_id}</DetailRow>
                                    <DetailRow label="Complaint">{selectedFlag.complaint_title}</DetailRow>
                                    <DetailRow label="Reporter">{selectedFlag.flagged_by_name}</DetailRow>
                                    <DetailRow label="Owner">{selectedFlag.owner_name}</DetailRow>
                                    <DetailRow label="Reason">{selectedFlag.reason_code}</DetailRow>
                                    <DetailRow label="Note">{selectedFlag.reason_text || "-"}</DetailRow>
                                    <DetailRow label="Complaint Status">
                                        <span className="capitalize">{selectedFlag.moderation_status}</span>
                                    </DetailRow>

                                    <label htmlFor={`${uid}-note`} className="sr-only">
                                        Resolution note
                                    </label>
                                    <textarea
                                        id={`${uid}-note`}
                                        value={resolutionNote}
                                        onChange={(e) => setResolutionNote(e.target.value)}
                                        placeholder="Resolution note (optional)"
                                        className="form-control h-24 mt-2 resize-none"
                                    />

                                    <div className="grid grid-cols-1 gap-2 pt-2">
                                        {DECISIONS.map(({ decision, label, variant }) => (
                                            <Button
                                                key={decision}
                                                variant={variant}
                                                onClick={() => handleDecision(decision)}
                                                disabled={deciding}
                                            >
                                                {label}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>
                    </div>

                    {totalPages > 1 && (
                        <nav className="flex items-center gap-2" aria-label="Flag pages">
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page <= 1}
                            >
                                Previous
                            </Button>
                            <span className="text-sm text-secondary">
                                Page {pagination.currentPage || page} of {totalPages}
                            </span>
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page >= totalPages}
                            >
                                Next
                            </Button>
                        </nav>
                    )}
                </div>
            </main>
        </div>
    );
}
