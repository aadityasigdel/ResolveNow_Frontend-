import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData.js";
import usePostData from "../../../hooks/PostData.js";
import Navbar from "../../../widgets/navigation/Navbar.jsx";
import FriendRequests from "../ui/Friends/FriendRequests";
import FriendsHeader from "../ui/Friends/FriendsHeader";
import FriendsList from "../ui/Friends/FriendsList";
import SearchResults from "../ui/Friends/SearchResults";

export default function Friends() {
    const token = useSelector((state) => state.auth.token);
    const myId = useSelector((state) => state.auth.user?.user_id);
    const [searchQuery, setSearchQuery] = useState("");
    const friendsApi = useFetchData();
    const pendingApi = useFetchData();
    const sentApi = useFetchData();
    const searchUsersApi = useFetchData();
    const { fetchData: fetchFriends } = friendsApi;
    const { fetchData: fetchPending } = pendingApi;
    const { fetchData: fetchSent } = sentApi;
    const { fetchData: searchUsers } = searchUsersApi;
    const requestApi = usePostData();
    const removeApi = usePostData();

    const [addingUserId, setAddingUserId] = useState(null);
    const [removingUserId, setRemovingUserId] = useState(null);

  
    useEffect(() => {
        if (token) {
            fetchFriends(
                import.meta.env.VITE_API_BASE_URL + "/api/friend/list",
                token,
            );
            fetchPending(
                import.meta.env.VITE_API_BASE_URL + "/api/friend/pending",
                token,
            );
            fetchSent(
                import.meta.env.VITE_API_BASE_URL + "/api/friend/sent",
                token,
            );
        }
    }, [fetchFriends, fetchPending, fetchSent, token]);

    const refreshFriends = useCallback(() => {
        fetchFriends(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/list",
            token,
        );
    }, [fetchFriends, token]);

    const refreshPending = () => {
        pendingApi.fetchData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/pending",
            token,
        );
    };

    const refreshSent = useCallback(() => {
        fetchSent(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/sent",
            token,
        );
    }, [fetchSent, token]);

   
    useEffect(() => {
        if (searchQuery.length < 2 || !token) {
            searchUsers("about:blank", token); 
            return;
        }

        const timeout = setTimeout(() => {
            const url = `${import.meta.env.VITE_API_BASE_URL}/api/friend/search?q=${encodeURIComponent(searchQuery)}`;
            console.log("Search URL:", url); 
            searchUsers(url, token);
        }, 400);

        return () => clearTimeout(timeout);
    }, [searchQuery, searchUsers, token]);

    useEffect(() => {
        if (requestApi.result?.success) {
            refreshSent();
            setAddingUserId(null); 
            toast.success("Friend request sent successfully");
        }
    }, [requestApi.result, refreshSent]);

    useEffect(() => {
        if (requestApi.responseError) {
            setAddingUserId(null); 
            toast.error(requestApi.responseError || "Failed to send friend request");
        }
    }, [requestApi.responseError]);

    useEffect(() => {
        if (removeApi.result?.success) {
            refreshFriends();
            setRemovingUserId(null); 
            toast.success("Friend removed successfully");
        }
    }, [removeApi.result, refreshFriends]);

    useEffect(() => {
        if (removeApi.responseError) {
            setRemovingUserId(null);
            toast.error(removeApi.responseError || "Failed to remove friend");
        }
    }, [removeApi.responseError]);

    const friendsList = Array.isArray(friendsApi.result)
        ? friendsApi.result
        : friendsApi.result?.data || [];

    const pendingList = Array.isArray(pendingApi.result)
        ? pendingApi.result
        : pendingApi.result?.data || [];

    const sentList = Array.isArray(sentApi.result)
        ? sentApi.result
        : sentApi.result?.data || [];

    const pendingIds = pendingList.map((p) => p.user_id);
    const friendsIds = friendsList.map((f) => f.user_id);
    const sentIds = sentList.map((s) => s.user_id);

    const searchResults = (() => {
        if (!searchUsersApi.result) return [];
        
        const data = Array.isArray(searchUsersApi.result) 
            ? searchUsersApi.result 
            : searchUsersApi.result?.data || [];
        
        if (!Array.isArray(data)) {
            console.warn("Search API returned non-array data:", searchUsersApi.result);
            return [];
        }
        
        return data.filter(
            (u) =>
                u.user_id !== myId &&
                !pendingIds.includes(u.user_id) &&
                !friendsIds.includes(u.user_id) &&
                !sentIds.includes(u.user_id),
        );
    })();

    const sendFriendRequest = (receiverId) => {
        setAddingUserId(receiverId);
        requestApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/request",
            { receiverId },
            token,
        );
    };

    const removeFriend = (friendUserId) => {
        setRemovingUserId(friendUserId);
        removeApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/remove",
            { friendId: friendUserId },
            token,
        );
    };

    return (
        <div className="app-shell flex-1">
            <Navbar />

            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
                <FriendsHeader
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                />

                {searchQuery.length >= 2 && (
                    <SearchResults
                        loading={searchUsersApi.loading}
                        results={searchResults}
                        onAddFriend={sendFriendRequest}
                        addingUserId={addingUserId}
                        requestLoading={requestApi.loading}
                    />
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 panel p-5">
                        {friendsApi.loading ? (
                            <div className="text-secondary">Loading friends...</div>
                        ) : (
                            <FriendsList
                                friends={friendsList}
                                onRespond={() => {
                                    refreshPending();
                                    refreshFriends();
                                }}
                                onRemove={removeFriend}
                                removingUserId={removingUserId}
                                removeLoading={removeApi.loading}
                            />
                        )}
                    </div>

                    {pendingApi.loading ? (
                        <div className="text-secondary">Loading requests...</div>
                    ) : (
                        <FriendRequests
                            requests={pendingList}
                            onRespond={() => {
                                refreshPending();
                                refreshFriends();
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
