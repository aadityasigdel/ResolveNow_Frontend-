import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import useFetchData from "../../../../hooks/FetchData";
import { timeAgo } from "../../../../utils/timeAgo";
import PostCard from "../../../complaints/ui/PostCard";

export default function UserComplaints({ userId }) {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();
    const [page, setPage] = useState(1);
    const [complaints, setComplaints] = useState([]);

    useEffect(() => {
        if (token && userId) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/user/${userId}?page=${page}&limit=5`,
                token,
            );
        }
    }, [fetchData, token, userId, page]);

    useEffect(() => {
        if (result?.complaints) {
            setComplaints(result.complaints);
        }
    }, [result]);

    const handleVoteSuccess = useCallback((updatedData) => {
        setComplaints((prev) =>
            prev.map((post) =>
                post.complaint_id === updatedData.complaint_id
                    ? { ...post, vote_count: updatedData.vote_count }
                    : post,
            ),
        );
    }, []);

    const handleDeleteSuccess = useCallback((deletedId) => {
        setComplaints((prev) =>
            prev.filter((post) => post.complaint_id !== deletedId),
        );
    }, []);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (loading)
        return <p className="font-ui text-muted">Loading your complaints...</p>;
    if (responseError)
        return <p className="font-ui text-muted">Unable to load complaints.</p>;
    if (!loading && complaints.length === 0)
        return (
            <div className="bg-raised/40 backdrop-blur-md rounded-2xl p-8 text-center border border-default-border font-ui">
                <p className="text-muted">
                    You haven't posted any complaints yet.
                </p>
            </div>
        );

    return (
        <div className="space-y-6 font-ui">
            <h3 className="text-xl font-semibold px-2">My Complaints</h3>
            <div className="grid grid-cols-1 gap-6">
                {complaints.map((complaint) => (
                    <PostCard
                        key={complaint.complaint_id}
                        complaintId={complaint.complaint_id}
                        userId={complaint.user_id}
                        user={complaint.user_name || "You"}
                        avatar={complaint.user_avatar}
                        timeAgo={timeAgo(complaint.submission_date)}
                        title={complaint.title}
                        description={complaint.description}
                        critical={complaint.priority === "High"}
                        votes={complaint.vote_count || 0}
                        reviews={complaint.feedback_count || 0}
                        status={complaint.status}
                        hasImage={complaint.img_proof !== null}
                        onVoteSuccess={handleVoteSuccess}
                        showMenuOption={true}
                        onDeleteSuccess={handleDeleteSuccess}
                    />
                ))}
            </div>

            {result?.total > 0 && (
                <div className="mt-10 flex flex-col items-center gap-4 py-6 border-t border-border-subtle">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1 || loading}
                            className="flex items-center gap-1 px-4 py-2 bg-control/40 border border-default-border rounded-xl text-sm font-medium hover:bg-control/60 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>

                        <div className="flex items-center gap-1">
                            {Array.from(
                                { length: result?.totalPages || 1 },
                                (_, i) => i + 1,
                            ).map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPage(p)}
                                    className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all border ${
                                        p === page
                                            ? "bg-status-info border-status-info-border text-primary shadow-lg"
                                            : "bg-control/40 border-default-border text-muted hover:border-status-info-border hover:text-primary"
                                    }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() =>
                                setPage((p) =>
                                    Math.min(result?.totalPages || 1, p + 1),
                                )
                            }
                            disabled={
                                page >= (result?.totalPages || 1) || loading
                            }
                            className="flex items-center gap-1 px-4 py-2 bg-control/40 border border-default-border rounded-xl text-sm font-medium hover:bg-control/60 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                    <p className="text-[10px] text-muted uppercase tracking-widest">
                        Page {page} of {result?.totalPages || 1}
                    </p>
                </div>
            )}
        </div>
    );
}
