import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useFetchData from "../../../../hooks/FetchData.js";
import Button from "../../../../shared/ui/Button";

export default function FriendsSidebar({ className = "" }) {
    const token = useSelector((state) => state.auth.token);
    const {
        fetchData,
        result: response,
        loading,
        responseError,
    } = useFetchData();

    const navigate = useNavigate();

    useEffect(() => {
        if (token) {
            fetchData(import.meta.env.VITE_API_BASE_URL + "/api/friend/list", token);
        }
    }, [fetchData, token]);

    const friends = response?.data || [];

    return (
        <aside className={`app-sidebar app-sidebar--friends w-72 ${className}`.trim()}>
            <div className="app-sidebar-header">Friends</div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {loading && (
                    <p className="text-secondary text-sm text-center mt-4">
                        Loading...
                    </p>
                )}

                {responseError && (
                    <p className="text-status-danger-text text-sm text-center mt-4">
                        {responseError}
                    </p>
                )}

                {friends.map((friend) => (
                    <div
                        key={friend.user_id}
                        onClick={() => navigate(`/chat`)}
                        className="app-sidebar-item"
                    >
                        <img
                            src={
                                friend.has_avatar
                                    ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${friend.user_id}/avatar`
                                    : "/default-avatar.png"
                            }
                            alt={`${friend.name} avatar`}
                            className="w-11 h-11 rounded-full object-cover border border-border shrink-0"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "/default-avatar.png";
                            }}
                        />
                        <div className="flex flex-col min-w-0">
                            <p className="text-primary text-sm font-medium truncate">
                                {friend.name}
                            </p>
                            <p className="text-secondary text-xs truncate max-w-[160px]">
                                {friend.email}
                            </p>
                        </div>
                    </div>
                ))}

                {!loading && friends.length === 0 && (
                    <div className="text-center mt-4 space-y-3">
                        <p className="text-secondary text-sm">
                            No friends found
                        </p>
                        <Button
                            variant="primary"
                            onClick={() => navigate("/chat")}
                        >
                            Go to Chat
                        </Button>
                    </div>
                )}
            </div>
        </aside>
    );
}
