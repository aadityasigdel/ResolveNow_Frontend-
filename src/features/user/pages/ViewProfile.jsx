import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import useFetchData from "../../../hooks/FetchData.js";
import { timeAgo } from "../../../utils/timeAgo";
import Navbar from "../../../widgets/navigation/Navbar";
import PostCard from "../../complaints/ui/PostCard";

function ViewProfileHeader({ user, userId }) {
    if (!user) return null;

    const avatarSrc = user.has_avatar
        ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}/avatar`
        : "/default-avatar.png";

    return (
        <div className="panel panel-body">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="relative">
                    <img
                        src={avatarSrc}
                        alt={`${user.name || "User"} avatar`}
                        className="avatar-lg w-24 h-24"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/default-avatar.png";
                        }}
                    />
                </div>

                <div className="flex-1 text-center md:text-left">
                    <h2 className="font-display text-2xl font-semibold text-primary">
                        {user.name || "Unknown User"}
                    </h2>

                    {user.role && (
                        <p className="text-secondary text-sm capitalize mt-1">
                            {user.role}
                        </p>
                    )}

                    {user.address && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-secondary justify-center md:justify-start">
                            <FaMapMarkerAlt /> {user.address}
                        </div>
                    )}

                    {user.bio && (
                        <p className="mt-3 text-secondary text-sm italic">
                            "{user.bio}"
                        </p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-sm text-secondary">
                {user.email && (
                    <div className="flex items-center gap-2">
                        <FaEnvelope /> {user.email}
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <FaPhoneAlt /> {user.contact_number || "Not provided"}
                </div>
            </div>

            {user.created_at && (
                <p className="meta-text mt-4">
                    Member since{" "}
                    {new Date(user.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                    })}
                </p>
            )}
        </div>
    );
}

function ViewProfileComplaints({ userId, token }) {
    const { fetchData, result, loading, responseError } = useFetchData();
    const [complaints, setComplaints] = useState([]);

    const handleVoteSuccess = (updated) => {
        setComplaints((prev) =>
            prev.map((c) =>
                c.complaint_id === updated.complaint_id
                    ? { ...c, vote_count: updated.vote_count }
                    : c,
            ),
        );
    };
    useEffect(() => {
        if (token && userId) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/user/${userId}`,
                token,
            );
        }
    }, [fetchData, token, userId]);

    useEffect(() => {
        if (result?.complaints) {
            setComplaints(result.complaints);
        }
    }, [result]);
    
    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (loading) return <p className="text-secondary">Loading complaints...</p>;
    if (responseError)
        return <p className="text-secondary">Unable to load complaints.</p>;
    if (complaints.length === 0)
        return (
            <div className="panel panel-body--lg text-center">
                <p className="text-secondary">
                    This user hasn't posted any complaints yet.
                </p>
            </div>
        );

    return (
        <div className="space-y-6">
            <h3 className="section-title px-2">Their Complaints</h3>
            <div className="grid grid-cols-1 gap-6">
                {complaints.map((complaint) => (
                    <PostCard
                        key={complaint.complaint_id}
                        complaintId={complaint.complaint_id}
                        user={complaint.user_name || "User"}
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
                    />
                ))}
            </div>
        </div>
    );
}

export default function ViewProfile() {
    const { userId } = useParams();
    const token = useSelector((state) => state.auth.token);

    const {
        fetchData: fetchUser,
        result: userResult,
        loading: userLoading,
        responseError: userError,
    } = useFetchData();

    useEffect(() => {
        if (token && userId) {
            fetchUser(
                `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}`,
                token,
            );
        }
    }, [fetchUser, userId, token]);

    const user = userResult?.data;

    return (
        <div className="app-shell">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="page-container px-6 py-10 space-y-8">
                {userLoading && (
                    <div className="empty-state">
                        Loading profile...
                    </div>
                )}
                {userError && (
                    <p className="text-secondary">Unable to load profile.</p>
                )}

                {user && (
                    <>
                        <ViewProfileHeader user={user} userId={userId} />

                        <div className="panel panel-body">
                            <h3 className="section-title mb-4">
                                Account Information
                            </h3>
                            <div className="space-y-4 text-sm">
                                <div className="kv-row divider-b pb-2">
                                    <span className="kv-label">
                                        Account Type
                                    </span>
                                    <span className="capitalize text-primary">
                                        {user.role}
                                    </span>
                                </div>
                                <div className="kv-row divider-b pb-2">
                                    <span className="kv-label">
                                        Join Date
                                    </span>
                                    <span className="text-primary">
                                        {user.created_at
                                            ? new Date(
                                                  user.created_at,
                                              ).toLocaleDateString("en-US", {
                                                  year: "numeric",
                                                  month: "long",
                                                  day: "numeric",
                                              })
                                            : "N/A"}
                                    </span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">
                                        Contact Number
                                    </span>
                                    <span className="text-primary">
                                        {user.contact_number || "Not provided"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <ViewProfileComplaints userId={userId} token={token} />
                    </>
                )}

                <div className="text-center pt-8 border-t border-border">
                    <p className="meta-text text-center">
                        ResolveNow Platform • Helping communities improve
                        together
                    </p>
                </div>
            </div>
        </div>
    );
}
