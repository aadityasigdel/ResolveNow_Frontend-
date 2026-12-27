import { useEffect, useId, useState } from "react";
import { FiAlertCircle, FiArrowLeft, FiCheckCircle, FiX, FiXCircle } from "react-icons/fi";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";
import Button from "../../../shared/ui/Button";
import Modal from "../../../shared/ui/Modal";
import ComplaintTimeline from "../../complaints/ui/ComplaintTimeline";

const API_URL = import.meta.env.VITE_API_BASE_URL;
const ACTIONABLE_STATUSES = ["Posted", "Pending", "Reported"];
const MIN_DECLINE_REASON_LENGTH = 3;

const STATUS_PILL = {
    Pending: "status-pill--warning",
    Noticed: "status-pill--info",
    Declined: "status-pill--danger",
    Resolved: "status-pill--success",
};

function StatusBadge({ status }) {
    return <span className={`status-pill ${STATUS_PILL[status] ?? "status-pill--neutral"}`}>{status}</span>;
}

function Section({ title, children }) {
    return (
        <section className="panel panel-body">
            <h2 className="eyebrow mb-3">{title}</h2>
            {children}
        </section>
    );
}

function Field({ label, children }) {
    return (
        <div>
            <p className="meta-text mb-1">{label}</p>
            <p className="font-medium text-primary">{children ?? "—"}</p>
        </div>
    );
}

function DeclineModal({ onConfirm, onCancel, loading }) {
    const [reason, setReason] = useState("");
    const id = useId();

    return (
        <Modal
            title="Decline Complaint"
            icon={<FiXCircle className="text-status-danger-text text-xl" aria-hidden="true" />}
            onClose={onCancel}
            actions={
                <>
                    <Button variant="secondary" onClick={onCancel} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        variant="danger"
                        onClick={() => onConfirm(reason)}
                        isLoading={loading}
                        disabled={reason.trim().length < MIN_DECLINE_REASON_LENGTH}
                    >
                        {loading ? "Declining…" : "Confirm Decline"}
                    </Button>
                </>
            }
        >
            <p className="modal-text mb-4">
                Please provide a reason for declining this complaint. The user will be notified.
            </p>
            <label htmlFor={id} className="sr-only">
                Reason for declining
            </label>
            <textarea
                id={id}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for declining..."
                rows={4}
                className="form-control resize-none"
            />
        </Modal>
    );
}

function ConfirmModal({ message, onConfirm, onCancel, loading }) {
    return (
        <Modal
            title="Confirm Action"
            icon={<FiAlertCircle className="text-status-warning-text text-xl" aria-hidden="true" />}
            onClose={onCancel}
            actions={
                <>
                    <Button variant="secondary" onClick={onCancel} disabled={loading}>
                        Cancel
                    </Button>
                    <Button onClick={onConfirm} isLoading={loading}>
                        {loading ? "Processing…" : "Confirm"}
                    </Button>
                </>
            }
        >
            <p className="modal-text">{message}</p>
        </Modal>
    );
}

export default function OrgComplaintDetails() {
    const { complaintId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);

    const { fetchData, result, loading, responseError } = useFetchData();
    const { postData, loading: actionLoading } = usePostData();

    const [showMarkConfirm, setShowMarkConfirm] = useState(false);
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [actionFeedback, setActionFeedback] = useState(null);
    const [localStatus, setLocalStatus] = useState(null);

    useEffect(() => {
        if (token && complaintId) {
            fetchData(`${API_URL}/admin/complaints/${complaintId}`, token);
        }
    }, [fetchData, complaintId, token]);

    const complaint = result?.complaint;
    const status = localStatus ?? complaint?.status;
    const canMarkOrDecline = ACTIONABLE_STATUSES.includes(status);

    const performAction = async ({ url, body, nextStatus, successMessage, failureMessage, close }) => {
        try {
            const response = await postData(url, body, token);

            if (!response?.success) {
                setActionFeedback({ type: "error", msg: failureMessage });
                return;
            }

            setLocalStatus(nextStatus);
            setActionFeedback({ type: "success", msg: successMessage });
        } catch {
            setActionFeedback({ type: "error", msg: failureMessage });
        } finally {
            close(false);
        }
    };

    const handleMarkConfirm = () =>
        performAction({
            url: `${API_URL}/org/report/mark`,
            body: { reportId: Number(complaintId), userId: complaint?.user_id ?? user?.user_id },
            nextStatus: "Noticed",
            successMessage: "Complaint marked as Noticed.",
            failureMessage: "Failed to mark complaint. Please try again.",
            close: setShowMarkConfirm,
        });

    const handleDeclineConfirm = (reason) =>
        performAction({
            url: `${API_URL}/org/report/decline`,
            body: { reportId: Number(complaintId), reason },
            nextStatus: "Declined",
            successMessage: "Complaint has been declined.",
            failureMessage: "Failed to decline complaint. Please try again.",
            close: setShowDeclineModal,
        });

    return (
        <div data-theme="dark" className="app-shell">
            {showMarkConfirm && (
                <ConfirmModal
                    message="Are you sure you want to mark this complaint as Noticed? The user will be notified."
                    onConfirm={handleMarkConfirm}
                    onCancel={() => setShowMarkConfirm(false)}
                    loading={actionLoading}
                />
            )}

            {showDeclineModal && (
                <DeclineModal
                    onConfirm={handleDeclineConfirm}
                    onCancel={() => setShowDeclineModal(false)}
                    loading={actionLoading}
                />
            )}

            <div className="max-w-3xl mx-auto p-6">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="group mb-6 flex items-center gap-2 text-secondary hover:text-primary transition-colors duration-150 cursor-pointer"
                >
                    <FiArrowLeft
                        className="group-hover:-translate-x-1 motion-safe:transition-transform"
                        aria-hidden="true"
                    />
                    Back to Complaints
                </button>

                {loading && (
                    <div className="flex items-center justify-center py-24" role="status">
                        <div className="spinner" />
                        <span className="sr-only">Loading complaint</span>
                    </div>
                )}

                {responseError && (
                    <div className="alert-danger text-center" role="alert">
                        {responseError}
                    </div>
                )}

                {actionFeedback && (
                    <div
                        role={actionFeedback.type === "error" ? "alert" : "status"}
                        className={`mb-6 flex items-center gap-3 rounded-xl border p-4 ${
                            actionFeedback.type === "success"
                                ? "bg-status-success text-status-success-text border-status-success-border"
                                : "bg-status-danger text-status-danger-text border-status-danger-border"
                        }`}
                    >
                        {actionFeedback.type === "success" ? (
                            <FiCheckCircle className="shrink-0" aria-hidden="true" />
                        ) : (
                            <FiAlertCircle className="shrink-0" aria-hidden="true" />
                        )}
                        <p className="text-sm">{actionFeedback.msg}</p>
                        <button
                            type="button"
                            onClick={() => setActionFeedback(null)}
                            className="ml-auto opacity-70 hover:opacity-100 cursor-pointer"
                            aria-label="Dismiss message"
                        >
                            <FiX aria-hidden="true" />
                        </button>
                    </div>
                )}

                {complaint && (
                    <div className="space-y-6">
                        <section className="panel panel-body">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h1 className="font-display text-2xl font-bold text-primary mb-2">
                                        {complaint.title}
                                    </h1>
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-secondary">
                                        <StatusBadge status={status} />
                                        <span>ID: #{complaint.complaint_id}</span>
                                        {complaint.priority && (
                                            <span className="capitalize">Priority: {complaint.priority}</span>
                                        )}
                                        {complaint.category && <span>Category: {complaint.category}</span>}
                                    </div>
                                </div>

                                {canMarkOrDecline ? (
                                    <div className="flex gap-3 shrink-0">
                                        <Button onClick={() => setShowMarkConfirm(true)} disabled={actionLoading}>
                                            <FiCheckCircle className="mr-2" aria-hidden="true" /> Mark as Noticed
                                        </Button>
                                        <Button
                                            variant="danger"
                                            onClick={() => setShowDeclineModal(true)}
                                            disabled={actionLoading}
                                        >
                                            <FiXCircle className="mr-2" aria-hidden="true" /> Decline
                                        </Button>
                                    </div>
                                ) : (
                                    <span className="status-pill status-pill--neutral self-end italic">
                                        No actions available for this status
                                    </span>
                                )}
                            </div>
                        </section>

                        <ComplaintTimeline complaint={complaint} statusOverride={status} />

                        <Section title="Description">
                            <p className="text-primary leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
                        </Section>

                        {complaint.img_proof_base64 && (
                            <Section title="Image Evidence">
                                <div className="flex justify-center">
                                    <img
                                        src={`data:image/jpeg;base64,${complaint.img_proof_base64}`}
                                        alt="Complaint evidence"
                                        className="max-w-full max-h-96 rounded-lg object-cover border border-border"
                                    />
                                </div>
                            </Section>
                        )}

                        {complaint.address && (
                            <Section title="Location">
                                <p className="text-primary">{complaint.address}</p>
                            </Section>
                        )}

                        <Section title="Reported By">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                                <Field label="Name">{complaint.user_name}</Field>
                                <Field label="Email">{complaint.user_email}</Field>
                                <Field label="Contact">{complaint.contact_number}</Field>
                            </div>
                        </Section>

                        {(complaint.org_type || complaint.org_description) && (
                            <Section title="Organisation">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <Field label="Type">{complaint.org_type}</Field>
                                    <Field label="Description">{complaint.org_description}</Field>
                                </div>
                            </Section>
                        )}

                        <p className="meta-text text-right">
                            Submitted:{" "}
                            {complaint.submission_date ? new Date(complaint.submission_date).toLocaleString() : "—"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
