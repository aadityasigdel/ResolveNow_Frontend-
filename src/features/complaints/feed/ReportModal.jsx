import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";

export default function ReportModal({ isOpen, onClose, complaintId }) {
    const token = useSelector((state) => state.auth.token);
    const { postData, responseError: postError } = usePostData();
    const { fetchData, result, loading: resloading } = useFetchData();
    
    const [selectedOrg, setSelectedOrg] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    
    const organizations = result?.data || result || [];


    useEffect(() => {
        if (isOpen) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/api/user/org/all`, token);
        }
    }, [fetchData, isOpen, token]);

    useEffect(() => {
        if (postError) {
            setError(postError);
        }
    }, [postError]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedOrg) {
            setError("Please select an organization");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            const res = await postData(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report`,
                {
                    complaintId,
                    organizationId: selectedOrg,
                },
                token
            );
            
            if (res) {
                setSuccess(true);
                setTimeout(() => {
                    setSuccess(false);
                    onClose();
                }, 2000);
            } else {
                setError("Unable to submit report right now. Please try again.");
            }
        } catch (err) {
            setError(err.message || "Unable to submit report right now. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div
                className="modal-backdrop"
                onClick={onClose}
            />

            <div className="modal-panel--themed animate-in zoom-in duration-200">
                <h3 className="modal-title text-xl mb-4">
                    Report Complaint
                </h3>

                {success ? (
                    <div className="text-center py-6">
                        <div className="icon-circle icon-circle--success w-16 h-16">
                            <FaCheckCircle className="text-3xl" />
                        </div>
                        <p className="text-status-success-text font-semibold">
                            Reported successfully!
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="form-label mb-2">
                                Select Organization responsible for this area
                            </label>
                            {resloading ? (
                                <div className="skeleton-bar h-10 rounded-lg" />
                            ) : (
                                <select
                                    value={selectedOrg}
                                    onChange={(e) =>
                                        setSelectedOrg(e.target.value)
                                    }
                                    className="form-control appearance-none"
                                >
                                    <option value="">
                                        Select Organization
                                    </option>
                                    {organizations.map((org) => (
                                        <option
                                            key={org.user_id || org.id}
                                            value={org.user_id || org.id}
                                        >
                                            {org.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        {error && (
                            <p className="form-error">{error}</p>
                        )}

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="btn btn-secondary flex-1"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting || resloading}
                                className="btn btn-primary flex-1 font-semibold"
                            >
                                {submitting ? "Reporting..." : "Submit Report"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
