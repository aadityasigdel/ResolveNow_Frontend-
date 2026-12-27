import { useEffect, useRef, useState } from "react";
import { FaBuilding, FaCheck, FaCheckCircle, FaComments } from "react-icons/fa";
import { IoIosWarning } from "react-icons/io";
import { IoStar, IoStarOutline } from "react-icons/io5";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";

export default function Review({ complaintId, onReviewSuccess, onLoadReviewCount }) {
    const token = useSelector((state) => state.auth.token);
    const API = import.meta.env.VITE_API_BASE_URL + "";
    const formRef = useRef(null);

    const { fetchData, result, loading, responseError } = useFetchData();
    const {
        postData,
        loading: posting,
        responseError: postError,
    } = usePostData();

    const LIMIT = 5;

    const [page, setPage] = useState(1);
    const [reviews, setReviews] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [report, setReport] = useState(null);

    useEffect(() => {
        if (!complaintId) return;
        setReviews([]);
        setPage(1);
        setHasMore(true);
        setReport(null);
    }, [complaintId]);

    useEffect(() => {
        if (!complaintId || !hasMore) return;

        fetchData(
            `${API}/api/review/${complaintId}?page=${page}&limit=${LIMIT}`,
            token,
        );
    }, [API, complaintId, fetchData, hasMore, page, token]);

    useEffect(() => {
        if (!result?.success) return;

        if (result.report) setReport(result.report);
        if (!Array.isArray(result.data)) return;

        setReviews((prev) => {
            if (page === 1) {
                return result.data;
            }

            const newData = result.data.filter(
                (r) => !prev.some((p) => p.feedback_id === r.feedback_id),
            );

            return [...prev, ...newData];
        });

        if (result.data.length < LIMIT) setHasMore(false);
    
        if (onLoadReviewCount && page === 1) {
            const totalCount = result.total ?? result.count ?? result.data.length;
            onLoadReviewCount(complaintId, totalCount);
        }
    }, [result, page, complaintId, onLoadReviewCount]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const tempId = `temp-${Date.now()}`;

        const tempReview = {
            feedback_id: tempId,
            name: "You",
            avatar: "/default-avatar.png",
            comment,
            rating,
            created_at: new Date().toISOString(),
            isTemp: true,
        };

        setReviews((prev) => [tempReview, ...prev]);
        setComment("");
        setRating(5);

        const response = await postData(
            `${API}/api/review/${complaintId}`,
            { rating, comment },
            token,
        );

        if (response?.success && response?.data) {
            setReviews((prev) =>
                prev.map((r) =>
                    r.feedback_id === tempId
                        ? {
                              ...response.data,
                              name: response.data.name || "You",
                              avatar: response.data.avatar || "/default-avatar.png",
                          }
                        : r,
                ),
            );

            if (onReviewSuccess) {
                onReviewSuccess(complaintId);
            }

         
            setHasMore(true);
            setPage(1);
            fetchData(
                `${API}/api/review/${complaintId}?page=1&limit=${LIMIT}`,
                token,
            );
            return;
        }

        setReviews((prev) => prev.filter((r) => r.feedback_id !== tempId));
    };

    const handleLoadMore = () => setPage((p) => p + 1);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-primary text-lg font-display font-bold">
                    Community Reviews
                </h3>
                <span className="status-pill status-pill--neutral text-sm px-3 py-1">
                    {reviews.length}{" "}
                    {reviews.length === 1 ? "Review" : "Reviews"}
                </span>
            </div>

            {report && (
                <div className="panel panel-body animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <span className="title-icon">
                                <FaBuilding />
                            </span>
                            <div>
                                <h4 className="text-primary font-bold">
                                    {report.organization_name}
                                </h4>
                                <p className="meta-text">
                                    Official Resolution Response
                                </p>
                            </div>
                        </div>

                        <span
                            className={`status-pill uppercase tracking-wider ${
                                report.report_status === "Declined"
                                    ? "status-pill--danger"
                                    : report.report_status === "Resolved" ||
                                        report.img_proof
                                      ? "status-pill--success"
                                      : "status-pill--info"
                            }`}
                        >
                            {report.img_proof
                                ? "Resolved"
                                : report.report_status}
                        </span>
                    </div>

                    {report.report_status === "Declined" ? (
                        <div className="callout callout--danger p-4 rounded-xl">
                            <p className="text-sm italic leading-relaxed">
                                <span className="font-bold not-italic block mb-1">
                                    Decline Message:
                                </span>
                                "
                                {report.decline_message ||
                                    "No reason provided."}
                                "
                            </p>
                        </div>
                    ) : report.img_proof ? (
                        <div className="space-y-4">
                            <div className="relative rounded-xl overflow-hidden border border-border bg-recessed group">
                                <img
                                    src={
                                        report.img_proof.startsWith("http")
                                            ? report.img_proof
                                            : `data:image/png;base64,${report.img_proof}`
                                    }
                                    className="w-full h-auto max-h-[300px] object-cover transition-transform duration-700 group-hover:scale-105"
                                    alt="Resolution proof"
                                />
                                <div className="absolute inset-0 bg-ink/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                    <p className="text-paper text-xs font-medium">
                                        Submitted by {report.organization_name}
                                    </p>
                                </div>
                            </div>
                            <div className="callout bg-status-success text-status-success-text border-status-success-border p-4 rounded-xl">
                                <p className="text-sm font-medium flex items-center gap-2">
                                    <FaCheckCircle /> This complaint has been officially
                                    resolved with visual proof.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="callout callout--info p-4 rounded-xl">
                            <p className="text-sm font-medium italic flex items-center gap-2">
                                <FaCheck /> This complaint is currently being
                                looked into by the organization.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {(responseError || postError) && (
                <div className="alert-danger flex gap-3 items-center">
                    <span>
                        <IoIosWarning />
                    </span>
                    <p className="text-sm flex-1">
                        {responseError || postError}
                    </p>
                </div>
            )}

            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="review-composer"
            >
                <label className="form-label mb-2">
                    Your Rating
                </label>
                <div className="flex items-center gap-2 mb-4">
                    {[5, 4, 3, 2, 1].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            disabled={posting}
                            className={`p-2 rounded-lg transition-all cursor-pointer ${
                                rating >= star
                                    ? "text-warning scale-110"
                                    : "text-muted hover:text-secondary"
                            }`}
                        >
                            {rating >= star ? <IoStar /> : <IoStarOutline />}
                        </button>
                    ))}
                    <span className="ml-2 text-primary font-medium">
                        {rating}.0
                    </span>
                </div>

                <div className="relative">
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                        maxLength={500}
                        placeholder="Share your experience..."
                        disabled={posting}
                        className="form-control p-4 rounded-xl resize-none"
                    />
                    <div className="meta-text absolute bottom-3 right-3">
                        {comment.length}/500
                    </div>
                </div>

                <div className="flex justify-end mt-4">
                    <button
                        type="submit"
                        disabled={posting || !comment.trim()}
                        className="btn btn-primary px-6"
                    >
                        {posting ? "Posting..." : "Post Review"}
                    </button>
                </div>
            </form>

            {reviews.length === 0 && !loading && (
                <div className="empty-state">
                    <div className="text-6xl mb-4 flex justify-center">
                        <FaComments />
                    </div>
                    No reviews yet
                </div>
            )}

            <div className="space-y-4">
                {reviews.map((r, index) => (
                    <div
                        key={r.feedback_id}
                        className={`review-card animate-rn-fade-in ${
                            r.isTemp ? "opacity-60" : ""
                        }`}
                        style={{
                            animationDelay: `${index * 100}ms`,
                        }}
                    >
                        <div className="flex gap-4">
                            <img
                                src={
                                    r.avatar
                                        ? r.avatar.startsWith("data:")
                                            ? r.avatar
                                            : `data:image/png;base64,${r.avatar}`
                                        : "/default-avatar.png"
                                }
                                alt={r.name}
                                className="w-10 h-10 rounded-full border-2 border-border"
                            />

                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-primary font-medium">
                                        {r.name || "Anonymous"}
                                    </span>
                                    <span className="meta-text">
                                        {new Date(
                                            r.created_at,
                                        ).toLocaleDateString()}
                                    </span>
                                </div>

                                {r.rating && (
                                    <div className="text-warning text-sm mb-2 flex items-center">
                                        {[...Array(r.rating)].map((_, i) => (
                                            <IoStar key={`filled-${i}`} />
                                        ))}

                                        {[...Array(5 - r.rating)].map(
                                            (_, i) => (
                                                <IoStarOutline
                                                    key={`empty-${i}`}
                                                />
                                            ),
                                        )}

                                        <span className="ml-1 meta-text">
                                            ({r.rating}/5)
                                        </span>
                                    </div>
                                )}

                                <p className="text-secondary text-sm">
                                    {r.comment}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {loading && (
                <div className="text-center py-6 text-secondary">
                    Loading reviews...
                </div>
            )}

            {hasMore && !loading && reviews.length > 0 && (
                <div className="text-center pt-2">
                    <button
                        onClick={handleLoadMore}
                        className="btn btn-secondary px-6 py-3"
                    >
                        Load More Reviews
                    </button>
                </div>
            )}
        </div>
    );
}
