import { memo, useMemo, useState } from "react";
import { FaBuilding, FaComments, FaSearch, FaUsers } from "react-icons/fa";

const ChatSidebar = memo(function ChatSidebar({
    conversations,
    friends,
    organizations,
    activeTab,
    setActiveTab,
    setActiveConversation,
    currentUserId,
    onOrganizationClick,
    onFriendClick,
}) {
    const [searchTerm, setSearchTerm] = useState("");

    const getUnreadCount = (conversation) => {
        const numericUnread =
            Number(conversation?.unreadCount) ||
            Number(conversation?.unread_count) ||
            Number(conversation?.unreadMessages) ||
            Number(conversation?.unread_messages) ||
            0;

        if (numericUnread > 0) return numericUnread;
        if (conversation?.unread === true || conversation?.is_unread === true)
            return 1;

        return 0;
    };

    const lowerSearchTerm = searchTerm.toLowerCase();

    const filteredConversations = useMemo(() => {
        if (activeTab !== "chats") return [];
        return (conversations || []).filter((conv) => {
            const other = conv.participants?.find(
                (p) => p.id !== currentUserId,
            );
            return other?.name?.toLowerCase().includes(lowerSearchTerm);
        });
    }, [conversations, currentUserId, lowerSearchTerm, activeTab]);

    const totalUnreadChats = useMemo(() => {
        return (conversations || []).reduce(
            (sum, conversation) => sum + getUnreadCount(conversation),
            0,
        );
    }, [conversations]);


    const conversationUserIds = useMemo(() => {
        return new Set(
            (conversations || [])
                .map((conv) => {
                    const other = conv.participants?.find(
                        (p) => p.id !== currentUserId,
                    );
                    return other?.id;
                })
                .filter(Boolean),
        );
    }, [conversations, currentUserId]);


    const friendsWithoutConv = useMemo(() => {
        if (activeTab !== "friends") return [];
        return (friends || [])
            .filter((f) => !conversationUserIds.has(f.user_id))
            .filter((f) => f.name?.toLowerCase().includes(lowerSearchTerm));
    }, [friends, conversationUserIds, lowerSearchTerm, activeTab]);

    const filteredOrganizations = useMemo(() => {
        if (activeTab !== "organizations") return [];
        return (organizations || []).filter((org) =>
            org.name?.toLowerCase().includes(lowerSearchTerm),
        );
    }, [organizations, lowerSearchTerm, activeTab]);

    console.log("organizations:", organizations);
    return (
        <div className="chat-list-pane flex flex-col bg-raised">
            <div className="chat-tabs border-b border-border">
                <button
                    onClick={() => setActiveTab("chats")}
                    className={`chat-tab flex items-center justify-center gap-1.5 px-2 py-4 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === "chats"
                            ? "text-link border-b-2 border-border-focus"
                            : "text-secondary hover:text-primary hover:bg-control-hover"
                    }`}
                    aria-label="Show recent chats"
                >
                    <FaComments /> Chats
                    {totalUnreadChats > 0 && (
                        <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-paper text-[10px] font-semibold flex items-center justify-center leading-none">
                            {totalUnreadChats > 9 ? "9+" : totalUnreadChats}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("friends")}
                    className={`chat-tab flex items-center justify-center gap-1.5 px-2 py-4 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === "friends"
                            ? "text-link border-b-2 border-border-focus"
                            : "text-secondary hover:text-primary hover:bg-control-hover"
                    }`}
                    aria-label="Show friends list"
                >
                    <FaUsers /> Friends
                </button>
                <button
                    onClick={() => setActiveTab("organizations")}
                    className={`chat-tab flex items-center justify-center gap-1.5 px-2 py-4 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === "organizations"
                            ? "text-link border-b-2 border-border-focus"
                            : "text-secondary hover:text-primary hover:bg-control-hover"
                    }`}
                >
                    <FaBuilding /> Organizations
                </button>
            </div>

            <div className="p-4 border-b border-border">
                <div className="relative">
                    <FaSearch className="search-field-icon text-sm" />
                    <input
                        type="text"
                        placeholder={`Search ${activeTab}...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-field-input py-2"
                        aria-label={`Search ${activeTab}`}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {activeTab === "chats" ? (
                    filteredConversations.length > 0 ? (
                        <>
                            {filteredConversations.map((conversation, idx) => {
                                const other = conversation.participants?.find(
                                    (p) => p.id !== currentUserId,
                                );
                                const unreadCount = getUnreadCount(conversation);

                                return (
                                    <button
                                        key={`conv-${conversation.id}-${idx}`}
                                        onClick={() =>
                                            setActiveConversation(conversation)
                                        }
                                        className={`w-full flex items-center gap-3 p-4 hover:bg-control-hover transition-colors border-b border-border-subtle cursor-pointer ${
                                            unreadCount > 0 ? "bg-selection" : ""
                                        }`}
                                    >
                                        <div className="flex-shrink-0">
                                            <img
                                                loading="lazy"
                                                src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${other?.id}/avatar`}
                                                alt={other?.name || "User"}
                                                className="chat-avatar"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src =
                                                        "/default-avatar.png";
                                                }}
                                            />
                                        </div>

                                        <div className="flex-1 min-w-0 text-left">
                                            <p className="font-medium truncate text-primary">
                                                {other?.name || "Unknown User"}
                                            </p>

                                            {conversation.lastMessage && (
                                                <p className={`text-sm truncate ${unreadCount > 0 ? "text-primary font-medium" : "text-secondary"}`}>
                                                    {conversation.lastMessage}
                                                </p>
                                            )}
                                        </div>

                                        {unreadCount > 0 && (
                                            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-action text-paper text-[11px] font-semibold flex items-center justify-center leading-none">
                                                {unreadCount > 9 ? "9+" : unreadCount}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </>
                    ) : (
                        <div className="empty-state p-8">
                            No recent conversations found
                        </div>
                    )
                ) : activeTab === "friends" ? (
                    friendsWithoutConv.length > 0 ? (
                        <>
                            {friendsWithoutConv.map((friend, idx) => (
                                <button
                                    key={`friend-${friend.user_id}-${idx}`}
                                    onClick={() =>
                                        onFriendClick && onFriendClick(friend)
                                    }
                                    className="w-full flex items-center gap-3 p-4 hover:bg-control-hover transition-colors border-b border-border-subtle cursor-pointer"
                                >
                                    <div className="flex-shrink-0">
                                        <img
                                            loading="lazy"
                                            src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${friend.user_id}/avatar`}
                                            alt={friend.name}
                                            className="chat-avatar"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src =
                                                    "/default-avatar.png";
                                            }}
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0 text-left">
                                        <p className="font-medium text-primary truncate">
                                            {friend.name}
                                        </p>
                                        <p className="text-sm text-link truncate">
                                            Start a conversation
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </>
                    ) : (
                        <div className="empty-state p-8">
                            No new friends to start chat with
                        </div>
                    )
                ) : filteredOrganizations.length > 0 ? (
                    filteredOrganizations.map((org, idx) => (
                        <button
                            key={`org-${org.user_id || org.id}-${idx}`}
                            onClick={() =>
                                onOrganizationClick && onOrganizationClick(org)
                            }
                            className="w-full flex items-center gap-3 p-4 hover:bg-control-hover transition-colors border-b border-border-subtle last:border-b-0 cursor-pointer"
                        >
                            <div className="flex-shrink-0">
                                <img
                                    loading="lazy"
                                    src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${org.user_id || org.id}/avatar`}
                                    alt={org.name}
                                    className="w-10 h-10 rounded-lg object-cover border border-border"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "/default-avatar.png";
                                    }}
                                />
                            </div>

                            <div className="flex-1 min-w-0 text-left">
                                <p className="font-medium text-primary truncate">
                                    {org.name}
                                </p>
                                {org.memberCount && (
                                    <p className="text-sm text-secondary">
                                        {org.memberCount} members
                                    </p>
                                )}
                            </div>
                        </button>
                    ))
                ) : (
                    <div className="empty-state p-8">
                        No organizations found
                    </div>
                )}
            </div>
        </div>
    );
});

export default ChatSidebar;
