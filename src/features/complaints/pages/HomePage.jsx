import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CiShare2 } from "react-icons/ci";
import { FaPlus } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/DynamicFetchData.js";
import Button from "../../../shared/ui/Button";
import SkeletonLoader from "../../../shared/ui/SkeletonLoader";
import { timeAgo } from "../../../utils/timeAgo";
import Navbar from "../../../widgets/navigation/Navbar";
import ComplaintSubmitModal from "../ui/ComplaintSubmitModal";
import Sidebar from "../ui/Homepage/FriendsSidebar";
import PostCard from "../ui/PostCard";

export default function HomePage() {
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, loading, responseError } = useFetchData();

    const [page, setPage] = useState(1);
    const [allPosts, setAllPosts] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [location, setLocation] = useState(null);
    const [locationLoading, setLocationLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const observerRef = useRef();


    useEffect(() => {
        let settled = false;
        const finishWithoutLocation = () => {
            if (settled) return;
            settled = true;
            setLocation(null);
            setLocationLoading(false);
        };

        const fallbackTimer = window.setTimeout(finishWithoutLocation, 5000);

        if (!navigator.geolocation) {
            finishWithoutLocation();
            window.clearTimeout(fallbackTimer);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                if (settled) return;
                settled = true;
                window.clearTimeout(fallbackTimer);
                setLocation({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                });
                setLocationLoading(false);
            },
            () => {
                finishWithoutLocation();
            },
            { timeout: 4500, maximumAge: 300000 }
        );

        return () => window.clearTimeout(fallbackTimer);
    }, []);

    useEffect(() => {
        if (!token) return;
        setAllPosts([]);
        setPage(1);
        setHasMore(true);
    }, [token]);

   
    useEffect(() => {
        if (!token || !hasMore || locationLoading) return;

        const locationQuery = location
            ? `&lat=${encodeURIComponent(location.lat)}&lng=${encodeURIComponent(location.lng)}`
            : "";
        fetchData({
            url: `${import.meta.env.VITE_API_BASE_URL}/api/post/feed?page=${page}${locationQuery}`,
            token,
        });
    }, [token, location, locationLoading, page, hasMore, fetchData]);

    
    useEffect(() => {
        if (!result?.data) return;

        const incomingPosts = result.data;

        setAllPosts((prev) => {
            if (page === 1) return incomingPosts;

            const existingIds = new Set(prev.map((p) => p.complaint_id));

            const uniquePosts = incomingPosts.filter(
                (post) => !existingIds.has(post.complaint_id),
            );

            return [...prev, ...uniquePosts];
        });

        if (incomingPosts.length === 0) {
            setHasMore(false);
        }
    }, [result, page]);

 
    const lastPostRef = useCallback(
        (node) => {
            if (loading) return;
            if (observerRef.current) observerRef.current.disconnect();

            observerRef.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && hasMore) {
                    setPage((prev) => prev + 1);
                }
            });

            if (node) observerRef.current.observe(node);
        },
        [loading, hasMore],
    );

    
    const handleShareIssue = useCallback(() => {
        setShowCreateModal(true);
    }, []);

    const handleComplaintCreated = useCallback(
        (newComplaint) => {
            if (!newComplaint) return;
            setAllPosts((prev) => [
                {
                    ...newComplaint,
                    has_image: Boolean(newComplaint.img_proof),
                    vote_count: 0,
                    feedback_count: 0,
                },
                ...prev,
            ]);
        },
        [],
    );

    const handleVoteSuccess = useCallback((updatedData) => {
        setAllPosts((prev) =>
            prev.map((post) =>
                post.complaint_id === updatedData.complaint_id
                    ? { ...post, vote_count: updatedData.vote_count }
                    : post,
            ),
        );
    }, []);

    const handleDeleteSuccess = useCallback((deletedId) => {
        setAllPosts((prev) =>
            prev.filter((post) => post.complaint_id !== deletedId),
        );
    }, []);

    const handleReviewSuccess = useCallback((complaintId) => {
        setAllPosts((prev) =>
            prev.map((post) =>
                post.complaint_id === complaintId
                    ? { ...post, feedback_count: (post.feedback_count || 0) + 1 }
                    : post,
            ),
        );
    }, []);

    const handleLoadReviewCount = useCallback((complaintId, totalCount) => {
        setAllPosts((prev) =>
            prev.map((post) =>
                post.complaint_id === complaintId
                    ? { ...post, feedback_count: totalCount }
                    : post,
            ),
        );
    }, []);

    const statusPriority = useMemo(
        () => ({ Posted: 0, Noticed: 1, Declined: 2, Resolved: 3 }),
        [],
    );

    const sortedPosts = useMemo(() => {
        return [...allPosts].sort((a, b) => {
            const statusA = statusPriority[a.status] ?? Number.MAX_SAFE_INTEGER;
            const statusB = statusPriority[b.status] ?? Number.MAX_SAFE_INTEGER;

            if (statusA !== statusB) return statusA - statusB;

            return new Date(b.submission_date) - new Date(a.submission_date);
        });
    }, [allPosts, statusPriority]);

    return (
        <div className="app-shell app-shell--feed flex flex-col">
            <Navbar />
            <div className="flex flex-1 min-h-0">
                <Sidebar className="hidden md:block w-64 flex-shrink-0" />

                <main className="feed-scroll flex-1 max-w-3xl mx-auto w-full px-4 py-6 md:px-8 md:py-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-border">
                        <div>
                            <h1 className="page-title text-2xl sm:text-3xl">
                                Community Feed
                            </h1>
                            <p className="text-secondary text-sm mt-1">
                                Nearby issues reported by your community
                            </p>
                        </div>
                    </div>

                    {responseError && (
                        <div className="text-center py-12 px-4">
                            <div className="bg-danger-soft border border-danger/40 rounded-xl p-6 max-w-md mx-auto">
                                <p className="text-danger font-semibold mb-2">Failed to load feed</p>
                                <p className="text-ink-soft text-sm mb-4">{responseError}</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="px-4 py-2 bg-danger/10 text-danger rounded-lg border border-danger/40 hover:bg-danger/20"
                                >
                                    Retry
                                </button>
                            </div>
                        </div>
                    )}

                    {!loading && !responseError && allPosts.length === 0 && (
                        <div className="empty-state">
                            {locationLoading ? (
                                <div role="status" aria-live="polite">
                                    <div className="feed-location-loading">
                                        <div className="feed-location-loading__icon">
                                            <FaLocationDot aria-hidden="true" />
                                        </div>
                                        <div>
                                            <p className="text-primary font-semibold text-base">
                                                Finding issues near you
                                            </p>
                                            <p className="text-secondary text-sm mt-1">
                                                Personalizing your community feed…
                                            </p>
                                        </div>
                                        <div className="feed-loading-pulse" aria-hidden="true">
                                            <span />
                                            <span />
                                            <span />
                                        </div>
                                    </div>
                                    <div className="feed-skeleton-stack" aria-hidden="true">
                                        <SkeletonLoader />
                                        <SkeletonLoader />
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <p className="mb-2">No issues found nearby.</p>
                                    <p className="text-[10px] text-ink-soft/70 mb-2">
                                        Coords: {location?.lat?.toFixed(4)}, {location?.lng?.toFixed(4)}
                                    </p>
                                    {location === null && !locationLoading && (
                                        <p className="text-xs text-warning">
                                            Note: Location is disabled. We're showing global results.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {sortedPosts.map((complaint, index) => {
                        const isLast = index === sortedPosts.length - 1;

                        return (
                            <div
                                key={complaint.complaint_id}
                                ref={isLast ? lastPostRef : null}
                            >
                                <PostCard
                                    complaintId={complaint.complaint_id}
                                    userId={complaint.user_id}
                                    user={complaint.user_name || "Anonymous"}
                                    avatar={complaint.user_avatar}
                                    timeAgo={timeAgo(complaint.submission_date)}
                                    distance={
                                        location && Number.isFinite(Number(complaint.distance_km))
                                            ? `${complaint.distance_km.toFixed(
                                                  1,
                                              )} km`
                                            : null
                                    }
                                    title={complaint.title}
                                    description={complaint.description}
                                    critical={complaint.priority === "High"}
                                    votes={
                                        Number.isFinite(complaint.vote_count)
                                            ? complaint.vote_count
                                            : 0
                                    }
                                    reviews={complaint.feedback_count || 0}
                                    status={complaint.status}
                                    hasImage={complaint.has_image}
                                    onVoteSuccess={handleVoteSuccess}
                                    onReviewSuccess={handleReviewSuccess}
                                    onLoadReviewCount={handleLoadReviewCount}
                                    showMenuOption={true}
                                    onDeleteSuccess={handleDeleteSuccess}
                                />
                            </div>
                        );
                    })}

                    {loading && (
                        <div className="space-y-6 w-full mt-6">
                            {[...Array(3)].map((_, i) => (
                                <SkeletonLoader key={`skeleton-${i}`} />
                            ))}
                        </div>
                    )}

                    {!hasMore && allPosts.length > 0 && (
                        <div className="text-center py-8 mt-8 border-t border-border">
                            <h3 className="font-display text-lg font-semibold mb-2 text-primary">
                                You're all caught up
                            </h3>
                            <p className="text-secondary text-sm mb-4">
                                Seen an issue in your neighborhood?
                            </p>
                            <Button variant="secondary" onClick={handleShareIssue}>
                                Share New Issue
                            </Button>
                        </div>
                    )}

                    <button
                        onClick={handleShareIssue}
                        className="share-fab"
                        aria-label="Share New Issue"
                    >
                        <CiShare2 className="text-xl" />
                        <span>Share New Issue</span>
                    </button>
                </main>
            </div>

            <ComplaintSubmitModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={handleComplaintCreated}
            />
        </div>
    );
}
