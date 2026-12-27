import { Image, Send, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaComments } from "react-icons/fa";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";
import Navbar from "../../../widgets/navigation/Navbar";
import { useChatConversations } from "../hooks/useChatConversations";
import { useChatMessages } from "../hooks/useChatMessages";
import { useChatSocket } from "../hooks/useChatSocket";
import ChatSidebar from "../ui/ChatSidebar";

export default function Chat() {
    const token = useSelector((s) => s.auth.token);
    const currentUser = useSelector((s) => s.auth.user);

    const { fetchData, result } = useFetchData();
    const friendsApi = useFetchData();
    const { postData: createConversation, result: convResult } = usePostData();
    const { postData: sendMessage, loading: messageSending } = usePostData();

   
    const [activeConversation, setActiveConversation] = useState(null);
    const [activeTab, setActiveTab] = useState("chats");
    const [organizations, setOrganizations] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

 
    const { conversations, setConversations, refreshConversations } = useChatConversations(token);
    const { messages, setMessages } = useChatMessages(
        token,
        activeConversation,
    );

    const currentUserId = currentUser?.user_id || currentUser?.id;

    const appendMessageUnique = useCallback((message) => {
        if (!message) return;

        setMessages((prev) => {
            const exists = prev.some((m) => {
                if (m?.id && message?.id) {
                    return m.id === message.id;
                }

                return (
                    m?.created_at === message?.created_at &&
                    m?.sender_id === message?.sender_id &&
                    m?.content === message?.content
                );
            });

            return exists ? prev : [...prev, message];
        });
    }, [setMessages]);

    const upsertConversationWithMessage = useCallback((message) => {
        if (!message) return;

        setConversations((prev) => {
            const list = Array.isArray(prev) ? prev : [];
            const conversationId = Number(message.conversation_id || message.conversationId);
            const existingIndex = list.findIndex(
                (conv) => Number(conv.id) === conversationId,
            );

            if (existingIndex === -1) {
                return list;
            }

            const next = [...list];
            next[existingIndex] = {
                ...next[existingIndex],
                lastMessage: message.type === "image"
                    ? "Image"
                    : (message.content || ""),
                sort_date: message.created_at || new Date().toISOString(),
            };

            const [updated] = next.splice(existingIndex, 1);
            next.unshift(updated);
            return next;
        });
    }, [setConversations]);

    useChatSocket(token, currentUserId, activeConversation, (message) =>
        {
            appendMessageUnique(message);
            upsertConversationWithMessage(message);
        },
    );

    useEffect(() => {
        if (!token) return;

        if (activeTab === "organizations") {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/organizations`,
                token,
            );
        }

        if (activeTab === "friends") {
            friendsApi.fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/friend/list`,
                token,
            );
        }
    }, [fetchData, friendsApi, token, activeTab]);

    useEffect(() => {
        if (result?.data) {
            setOrganizations(result.data);
        }
    }, [result?.data]);

    const friendsList = useMemo(() => {
        return Array.isArray(friendsApi.result?.data)
            ? friendsApi.result.data
            : [];
    }, [friendsApi.result?.data]);

    const handleStartConversation = useCallback(
        async (participantId) => {
            try {
                await createConversation(
                    import.meta.env.VITE_API_BASE_URL + "/api/conversations",
                    {
                        receiverId: participantId,
                    },
                    token
                );
            } catch (error) {
                console.error("Error creating conversation:", error);
            }
        },
        [token, createConversation],
    );

    useEffect(() => {
        if (convResult?.success) {
            const data = convResult;
            if (data.data?.id) {
                const newConvId = data.data.id;
                const participantId = data.data.participants?.[0]?.id;
                const participantName = data.data.participants?.[0]?.name;
                const participantAvatar = data.data.participants?.[0]?.avatar;

                const newConv = {
                    id: newConvId,
                    participants: [
                        {
                            id: participantId,
                            name: participantName,
                            avatar: participantAvatar,
                        },
                        {
                            id: currentUserId,
                            name: currentUser?.name || "Me",
                            avatar: currentUser?.avatar,
                        },
                    ],
                };
                setActiveConversation(newConv);
                setActiveTab("chats");
                refreshConversations();
            }
        }
    }, [convResult, currentUserId, currentUser?.name, currentUser?.avatar, refreshConversations]);

    const handleOrganizationClick = useCallback(
        (org) => {
            handleStartConversation(org.user_id);
        },
        [handleStartConversation],
    );

    const handleFriendClick = useCallback(
        (friend) => {
            handleStartConversation(
                friend.user_id,
            );
        },
        [handleStartConversation],
    );

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!newMessage.trim() && !selectedImage) || !activeConversation)
            return;

        const formData = new FormData();
        formData.append("conversationId", activeConversation.id);
        if (newMessage.trim()) formData.append("content", newMessage);
        if (selectedImage) formData.append("image", selectedImage);
        formData.append("type", selectedImage ? "image" : "text");

        const response = await sendMessage(
            import.meta.env.VITE_API_BASE_URL + "/api/messages",
            formData,
            token
        );

        if (response?.success && response?.data) {
            appendMessageUnique(response.data);
            upsertConversationWithMessage(response.data);
            setNewMessage("");
            handleRemoveImage();
            refreshConversations();
        }
    };

    return (
        <div className="app-shell flex flex-col">
            <Navbar />

            <div className="flex-1 max-w-7xl mx-auto w-full p-4">
                <div className="chat-panel relative">
                    <div className={`${activeConversation ? "hidden md:flex" : "flex"} w-full md:w-80 h-full`}>
                        <ChatSidebar
                            conversations={conversations || []}
                            friends={friendsList}
                            organizations={organizations}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                            setActiveConversation={setActiveConversation}
                            currentUserId={currentUserId}
                            onOrganizationClick={handleOrganizationClick}
                            onFriendClick={handleFriendClick}
                        />
                    </div>

                    <div className={`${activeConversation ? "flex" : "hidden md:flex"} chat-thread`}>
                        {activeConversation ? (
                            <div className="flex-1 flex flex-col overflow-hidden h-full">
                                <div className="chat-header">
                                    <button
                                        onClick={() => setActiveConversation(null)}
                                        className="icon-button md:hidden rounded-full"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                                    </button>
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${activeConversation.participants?.find(p => p.id !== currentUserId)?.id}/avatar`}
                                            alt="Avatar"
                                            className="chat-avatar"
                                            onError={(e) => { e.target.src = "/default-avatar.png" }}
                                        />
                                        <div>
                                            <h3 className="font-semibold text-primary">
                                                {activeConversation.participants?.find(p => p.id !== currentUserId)?.name || "Chat"}
                                            </h3>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {(messages || []).length === 0 ? (
                                        <div className="empty-state flex-1 flex items-center justify-center h-full">
                                            Start your conversation...
                                        </div>
                                    ) : (
                                        (messages || []).map((msg, idx) => (
                                            <div
                                                key={
                                                    msg.id
                                                        ? `msg-${msg.id}`
                                                        : `msg-idx-${idx}`
                                                }
                                                className={`chat-bubble ${
                                                    msg.sender_id ===
                                                    currentUserId
                                                        ? "chat-bubble--own"
                                                        : "chat-bubble--other"
                                                }`}
                                            >
                                                {msg.image_data && (
                                                    <img
                                                        src={msg.image_data}
                                                        alt="Sent"
                                                        className="max-w-full rounded-lg mb-2 cursor-pointer hover:opacity-90 transition-opacity"
                                                    />
                                                )}
                                                {msg.content}
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="chat-composer">
                                    {imagePreview && (
                                        <div className="relative inline-block mb-3">
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className="h-20 w-20 object-cover rounded-lg border border-border"
                                            />
                                            <button
                                                onClick={handleRemoveImage}
                                                className="badge-removable"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    )}
                                    <form
                                        onSubmit={handleSendMessage}
                                        className="flex items-center gap-2"
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleImageChange}
                                            accept="image/*"
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className="icon-button"
                                            disabled={messageSending}
                                        >
                                            <Image size={24} />
                                        </button>
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) =>
                                                setNewMessage(e.target.value)
                                            }
                                            placeholder="Type a message..."
                                            className="form-control flex-1"
                                            disabled={messageSending}
                                        />
                                        <button
                                            type="submit"
                                            disabled={
                                                (!newMessage.trim() &&
                                                    !selectedImage) ||
                                                messageSending
                                            }
                                            className="btn btn-primary sm:px-5"
                                        >
                                            <Send
                                                size={18}
                                                className={
                                                    messageSending
                                                        ? "animate-pulse"
                                                        : ""
                                                }
                                            />
                                            <span className="hidden sm:inline">
                                                {messageSending
                                                    ? "Sending..."
                                                    : "Send"}
                                            </span>
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-secondary flex-col gap-4 p-6 text-center">
                                <div className="chat-empty-icon">
                                    <FaComments size={40} />
                                </div>
                                <div>
                                    <h2 className="section-title text-xl mb-2">Your Messages</h2>
                                    <p className="max-w-xs text-sm">Select a friend or organization from the sidebar to start a conversation.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
