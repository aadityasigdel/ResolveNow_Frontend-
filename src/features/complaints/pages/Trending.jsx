import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FaFilter, FaSearch, FaSpinner, FaSync } from "react-icons/fa";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData.js";
import InputField from "../../../shared/ui/InputField";
import Navbar from "../../../widgets/navigation/Navbar";
import PostCard from "../ui/PostCard";

export default function Trending() {
    const token = useSelector((state) => state.auth.token);

    const {
        fetchData,
        result: response,
        loading,
        responseError,
    } = useFetchData();

    const [page, setPage] = useState(1);
    const [allPosts, setAllPosts] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchAllComplaints, setSearchAllComplaints] = useState(false);

    const [priority, setPriority] = useState("all");
    const [onlyCritical, setOnlyCritical] = useState(false);

    const [showFilters, setShowFilters] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const statusPriority = useMemo(
        () => ({ Pending: 0, Noticed: 1, Declined: 2, Resolved: 3 }),
        [],
    );

    const buildTrendingUrl = useCallback(
        (currentPage) => {
            const params = new URLSearchParams({
                page: String(currentPage),
                searchAll: String(searchAllComplaints),
            });

            const trimmedQuery = searchQuery.trim();
            if (trimmedQuery) {
                params.set("q", trimmedQuery);
            }

            return `${import.meta.env.VITE_API_BASE_URL}/api/trending?${params.toString()}`;
        },
        [searchQuery, searchAllComplaints],
    );

    useEffect(() => {
        setAllPosts([]);
        setPage(1);
        setHasMore(true);
    }, [searchQuery, searchAllComplaints]);

    useEffect(() => {
        if (token && hasMore) {
            fetchData(buildTrendingUrl(page), token);
        }
    }, [token, page, hasMore, fetchData, buildTrendingUrl]);

    useEffect(() => {
        if (!response?.data) return;

        const newData = response.data;

        if (newData.length > 0) {
            setAllPosts((prev) => {
                const ids = new Set(prev.map((p) => p.complaint_id));
                const unique = newData.filter((f) => !ids.has(f.complaint_id));
                return [...prev, ...unique].sort(
                    (a, b) =>
                        (b.vote_count || 0) - (a.vote_count || 0) ||
                        new Date(b.submission_date) -
                            new Date(a.submission_date),
                );
            });
        } else {
            setHasMore(false);
        }

        setIsRefreshing(false);
    }, [response]);

    useEffect(() => {
        if (responseError) {
            toast.error(
                "Unable to load complaints right now. Please refresh or try again shortly.",
            );
        }
    }, [responseError]);

    const handleRefresh = useCallback(() => {
        setIsRefreshing(true);
        setAllPosts([]);
        setPage(1);
        setHasMore(true);
        if (token) {
            fetchData(buildTrendingUrl(1), token);
        }
    }, [token, fetchData, buildTrendingUrl]);

    const handleVoteSuccess = useCallback((updatedData) => {
        setAllPosts((prev) =>
            prev.map((p) =>
                p.complaint_id === updatedData.complaint_id
                    ? { ...p, vote_count: updatedData.vote_count }
                    : p,
            ),
        );
    }, []);

    const handleReviewSuccess = useCallback((complaintId) => {
        setAllPosts((prev) =>
            prev.map((p) =>
                p.complaint_id === complaintId
                    ? { ...p, feedback_count: (p.feedback_count || 0) + 1 }
                    : p,
            ),
        );
    }, []);

    const handleLoadReviewCount = useCallback((complaintId, totalCount) => {
        setAllPosts((prev) =>
            prev.map((p) =>
                p.complaint_id === complaintId
                    ? { ...p, feedback_count: totalCount }
                    : p,
            ),
        );
    }, []);

    useEffect(() => {
        if (!token || allPosts.length === 0) return;

        const postsToFetch = allPosts.filter(
            (p) => !p.feedback_count || p.feedback_count === 0,
        );
        if (postsToFetch.length === 0) return;

        const fetchReviewCounts = async () => {
            const countMap = {};

            try {
                await Promise.all(
                    postsToFetch.map((post) =>
                        fetch(
                            `${import.meta.env.VITE_API_BASE_URL}/api/review/${post.complaint_id}?page=1&limit=100`,
                            {
                                headers: { Authorization: `Bearer ${token}` },
                            },
                        )
                            .then((res) => res.json())
                            .then((data) => {
                                if (data.success && Array.isArray(data.data)) {
                                    const totalCount =
                                        data.total ?? data.data.length ?? 0;
                                    countMap[post.complaint_id] = totalCount;
                                }
                            })
                            .catch(() => {}),
                    ),
                );

                if (Object.keys(countMap).length > 0) {
                    setAllPosts((prev) =>
                        prev.map((post) => {
                            if (post.complaint_id in countMap) {
                                return {
                                    ...post,
                                    feedback_count: countMap[post.complaint_id],
                                };
                            }
                            return post;
                        }),
                    );
                }
            } catch (error) {
                console.error("Unable to load review counts:", error);
            }
        };

        const timer = setTimeout(fetchReviewCounts, 800);
        return () => clearTimeout(timer);
    }, [token, allPosts]);

    const filteredPosts = useMemo(() => {
        return allPosts
            .filter((post) => {
                if (priority !== "all" && post.priority !== priority)
                    return false;

                if (onlyCritical && post.priority !== "High") return false;

                return true;
            })
            .sort((a, b) => {
                const voteDiff = (b.vote_count || 0) - (a.vote_count || 0);
                if (voteDiff !== 0) return voteDiff;

                const statusA = statusPriority[a.status];
                const statusB = statusPriority[b.status];
                if (statusA !== statusB) return statusA - statusB;

                return (
                    new Date(b.submission_date) - new Date(a.submission_date)
                );
            });
    }, [allPosts, priority, onlyCritical, statusPriority]);

    const formatDate = (d) => {
        const date = new Date(d);
        const diff = (Date.now() - date) / 60000;
        if (diff < 60) return `${Math.floor(diff)} min ago`;
        if (diff < 1440) return `${Math.floor(diff / 60)} hr ago`;
        return date.toLocaleDateString();
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case "High":
                return "text-priority-high";
            case "Medium":
                return "text-priority-medium";
            case "Low":
                return "text-priority-low";
            default:
                return "text-muted";
        }
    };

    return (
        <div className="app-shell">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="page-container--wide">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="page-title">Trending Complaints</h1>
                        <p className="page-subtitle">
                            Most voted community issues
                        </p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing || loading}
                        className="btn btn-secondary"
                    >
                        {isRefreshing ? (
                            <FaSpinner className="animate-spin" />
                        ) : (
                            <FaSync />
                        )}
                        Refresh
                    </button>
                </div>

                <div className="relative max-w-2xl mb-6">
                    <InputField
                        placeholder="Search complaints..."
                        icon={<FaSearch className="text-muted" />}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <div className="mt-3">
                        <label className="inline-flex items-center gap-3 text-sm text-secondary cursor-pointer">
                            <button
                                type="button"
                                role="switch"
                                aria-checked={searchAllComplaints}
                                onClick={() =>
                                    setSearchAllComplaints((prev) => !prev)
                                }
                                className={`toggle-switch ${
                                    searchAllComplaints
                                        ? "toggle-switch--on"
                                        : "toggle-switch--off"
                                }`}
                            >
                                <span className="toggle-thumb" />
                            </button>
                            Search in all complaints
                        </label>
                    </div>
                </div>

                <div className="panel p-4 mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2 text-primary font-medium">
                            <FaFilter />
                            Filters
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="text-secondary hover:text-primary cursor-pointer"
                        >
                            {showFilters ? "Hide" : "Show"}
                        </button>
                    </div>

                    {showFilters && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                className="form-control"
                            >
                                <option value="all">All Priorities</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>

                            <button
                                onClick={() => {
                                    setPriority("all");
                                    setOnlyCritical(false);
                                    setSearchQuery("");
                                    setSearchAllComplaints(false);
                                }}
                                className="btn btn-secondary"
                            >
                                Reset
                            </button>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {filteredPosts.map((c) => (
                        <PostCard
                            key={c.complaint_id}
                            complaintId={c.complaint_id}
                            userId={c.user_id}
                            user={c.name}
                            avatar={c.user_avatar}
                            timeAgo={formatDate(c.submission_date)}
                            title={c.title}
                            description={c.description}
                            hasImage={c.has_image}
                            critical={c.priority === "High"}
                            votes={c.vote_count || 0}
                            reviews={c.feedback_count || 0}
                            status={c.status}
                            onVoteSuccess={handleVoteSuccess}
                            onReviewSuccess={handleReviewSuccess}
                            onLoadReviewCount={handleLoadReviewCount}
                            showMenuOption={false}
                            additionalInfo={
                                <div
                                    className={`text-sm ${getPriorityColor(
                                        c.priority,
                                    )}`}
                                >
                                    {c.priority} Priority
                                </div>
                            }
                        />
                    ))}
                </div>

                {hasMore && !loading && (
                    <div className="text-center mt-10">
                        <button
                            onClick={() => setPage((p) => p + 1)}
                            className="btn btn-primary btn-pill px-8 py-3"
                        >
                            Load More
                        </button>
                    </div>
                )}

                {loading && (
                    <div className="flex justify-center py-8">
                        <div className="spinner" />
                    </div>
                )}
            </div>
        </div>
    );
}
