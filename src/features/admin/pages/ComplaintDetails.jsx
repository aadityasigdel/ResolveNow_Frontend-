import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { IoMdArrowRoundBack } from "react-icons/io";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import useFetchData from "../../../hooks/FetchData";
import Button from "../../../shared/ui/Button";
import ComplaintTimeline from "../../complaints/ui/ComplaintTimeline";

const InfoBlock = ({ title, children }) => (
    <section>
        <h3 className="section-title">{title}</h3>
        <div className="inset-box text-secondary">{children}</div>
    </section>
);

export default function ComplaintDetails() {
    const { complaintId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, loading, responseError } = useFetchData();
    const { fetchData: fetchHistory, result: historyResult } = useFetchData();
    const [history, setHistory] = useState([]);

    useEffect(() => {
        if (token && complaintId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`, token);
            fetchHistory(`${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}/history`, token);
        }
    }, [complaintId, fetchData, fetchHistory, token]);

    useEffect(() => {
        if (responseError) toast.error(responseError);
    }, [responseError]);

    useEffect(() => {
        if (historyResult?.success) setHistory(historyResult.history || []);
    }, [historyResult]);

    const complaint = result?.complaint;

    return (
        <div data-theme="dark" className="app-shell">
            <div className="max-w-4xl mx-auto p-6">
                <header className="flex items-center gap-4 mb-6">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="icon-button p-2"
                        aria-label="Go back"
                    >
                        <IoMdArrowRoundBack aria-hidden="true" />
                    </button>
                    <h1 className="page-title">Complaint Details</h1>
                </header>

                {loading && (
                    <p className="empty-state" role="status">
                        Loading complaint...
                    </p>
                )}

                {complaint && (
                    <article className="panel panel-body space-y-8">
                        <header>
                            <h2 className="font-display text-2xl font-bold text-primary">{complaint.title}</h2>
                            <p className="meta-text mt-1">Complaint ID: {complaint.complaint_id}</p>
                        </header>

                        <div className="flex flex-wrap gap-6 text-sm text-secondary">
                            <span>Status: {complaint.status}</span>
                            <span>Priority: {complaint.priority}</span>
                            <span>Category: {complaint.category || "-"}</span>
                        </div>

                        <ComplaintTimeline complaint={complaint} />

                        {history.length > 0 && (
                            <InfoBlock title="Status audit history">
                                <div className="space-y-2">
                                    {history.map((event) => (
                                        <p key={event.history_id} className="text-sm">
                                            <strong>{event.from_status || "Created"} → {event.to_status}</strong>{" "}
                                            by {event.changed_by_name || `User #${event.changed_by}`} on {new Date(event.created_at).toLocaleString()}
                                            {event.reason ? ` — ${event.reason}` : ""}
                                        </p>
                                    ))}
                                </div>
                            </InfoBlock>
                        )}

                        <InfoBlock title="Description">{complaint.description}</InfoBlock>

                        {complaint.address && <InfoBlock title="Location">{complaint.address}</InfoBlock>}

                        <InfoBlock title="Posted By">
                            <p>Name: {complaint.user_name}</p>
                            <p>Email: {complaint.user_email}</p>
                            <p>Contact: {complaint.contact_number || "-"}</p>
                        </InfoBlock>

                        <InfoBlock title="Organization">
                            <p>Type: {complaint.org_type || "-"}</p>
                            <p>Description: {complaint.org_description || "-"}</p>
                        </InfoBlock>

                        <p className="meta-text">
                            Submitted:{" "}
                            {complaint.submission_date ? new Date(complaint.submission_date).toLocaleString() : "-"}
                        </p>

                        <Button onClick={() => navigate(`/admin/complaints/edit/${complaintId}`)}>Edit</Button>
                    </article>
                )}
            </div>
        </div>
    );
}
