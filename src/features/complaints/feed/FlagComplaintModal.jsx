import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FaCheckCircle, FaFlag } from "react-icons/fa";
import { useSelector } from "react-redux";
import usePostData from "../../../hooks/PostData";

const REASON_OPTIONS = [
    { value: "spam", label: "Spam or Misleading" },
    { value: "false_information", label: "False Information" },
    { value: "abusive_language", label: "Abusive Language" },
    { value: "hate_or_harassment", label: "Hate or Harassment" },
    { value: "sexual_content", label: "Sexual Content" },
    { value: "violence", label: "Violence" },
    { value: "other", label: "Other" },
];

export default function FlagComplaintModal({ isOpen, onClose, complaintId, onSuccess }) {
    const token = useSelector((state) => state.auth.token);
    const { postData, responseError } = usePostData();

    const [reasonCode, setReasonCode] = useState("spam");
    const [reasonText, setReasonText] = useState("");
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [shouldShowError, setShouldShowError] = useState(false);

    useEffect(() => {
        if (responseError && shouldShowError) {
            toast.error(responseError);
        }
    }, [responseError, shouldShowError]);

    useEffect(() => {
        if (isOpen) {
            setShouldShowError(false);
            setReasonCode("spam");
            setReasonText("");
            setSuccess(false);
        } else {
            setShouldShowError(false);
        }
    }, [isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);

            const response = await postData(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/flag`,
                {
                    complaintId,
                    reasonCode,
                    reasonText: reasonText.trim(),
                },
                token,
            );

            const isSuccessful =
                Boolean(response) &&
                (response.success === undefined || response.success === true);

            if (!isSuccessful) {
                setShouldShowError(true);
                return;
            }

            setShouldShowError(false);
            setSuccess(true);
            if (onSuccess) onSuccess();

            setTimeout(() => {
                setSuccess(false);
                onClose();
            }, 1300);
        } catch (error) {
            console.error("Unable to flag complaint:", error);
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay z-[120]">
            <div className="modal-backdrop" onClick={onClose} />

            <div className="modal-panel--themed">
                <h3 className="modal-title text-xl mb-4 flex items-center gap-2">
                    <FaFlag className="text-danger" /> Flag Complaint
                </h3>

                {success ? (
                    <div className="text-center py-6">
                        <div className="icon-circle icon-circle--success w-16 h-16">
                            <FaCheckCircle className="text-3xl" />
                        </div>
                        <p className="text-status-success-text font-semibold">Flag submitted for moderation</p>
                    </div>
                ) : (
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div>
                            <label className="form-label mb-2">Reason</label>
                            <select
                                value={reasonCode}
                                onChange={(e) => setReasonCode(e.target.value)}
                                className="form-control appearance-none"
                            >
                                {REASON_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="form-label mb-2">Details (optional)</label>
                            <textarea
                                value={reasonText}
                                onChange={(e) => setReasonText(e.target.value)}
                                placeholder="Add more context for moderators"
                                className="form-control h-28 resize-none"
                            />
                        </div>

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
                                disabled={submitting}
                                className="btn btn-danger flex-1 font-semibold"
                            >
                                {submitting ? "Submitting..." : "Submit Flag"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
