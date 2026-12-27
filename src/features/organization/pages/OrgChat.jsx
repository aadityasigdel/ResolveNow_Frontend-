import { Image, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FaComments } from "react-icons/fa";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/OrganizationMenu";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";
import Sidebar from "../../../shared/ui/Sidebar";
import { DEFAULT_AVATAR } from "../../../utils/avatar";
import { useChatConversations } from "../../chat/hooks/useChatConversations";
import { useChatMessages } from "../../chat/hooks/useChatMessages";
import { useChatSocket } from "../../chat/hooks/useChatSocket";
import ChatSidebar from "../../chat/ui/ChatSidebar";

const API_URL = import.meta.env.VITE_API_BASE_URL;

const getImageSrc = (msg) => {
    const candidate = msg?.image_data || msg?.image || msg?.image_url || msg?.media_url || null;

    if (!candidate) return null;
    if (/^(https?:|data:)/.test(candidate)) return candidate;
    if (candidate.startsWith("/")) return `${API_URL}${candidate}`;

    return `data:image/jpeg;base64,${candidate}`;
};

export default function Chat() {
    const token = useSelector((s) => s.auth.token);
    const currentUser = useSelector((s) => s.auth.user);

    const friendsApi = useFetchData();
    const { postData: createConversation, result: convResult } = usePostData();
    const { postData: sendMessage, result: messageResult, loading: isSending } = usePostData();

    const [activeConversation, setActiveConversation] = useState(null);
    const [activeTab, setActiveTab] = useState("friends");
    const [newMessage, setNewMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    const { conversations } = useChatConversations(token);
    const { messages, setMessages } = useChatMessages(token, activeConversation);

    const currentUserId = currentUser?.user_id || currentUser?.id;

    useChatSocket(token, currentUserId, activeConversation, (message) => setMessages((prev) => [...prev, message]));

    useEffect(() => {
        if (!token) return;
        friendsApi.fetchData(`${API_URL}/api/friend/list`, token);
    }, [friendsApi, token]);

    const friendsList = Array.isArray(friendsApi.result?.data) ? friendsApi.result.data : [];

    const handleFriendClick = async (friend) => {
        try {
            await createConversation(`${API_URL}/api/conversations`, { receiverId: friend.user_id }, token);
        } catch (error) {
            console.error("Error creating conversation:", error);
        }
    };

    useEffect(() => {
        if (convResult?.success && convResult?.data?.id) {
            setActiveConversation({
                id: convResult.data.id,
                participants: [...(convResult.data.participants || [])],
            });
            setActiveTab("friends");
        }
    }, [convResult]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setSelectedImage(file);
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!newMessage.trim() && !selectedImage) || !activeConversation) return;

        const formData = new FormData();
        formData.append("conversationId", activeConversation.id);
        if (newMessage.trim()) formData.append("content", newMessage);
        if (selectedImage) formData.append("image", selectedImage);
        formData.append("type", selectedImage ? "image" : "text");

        await sendMessage(`${API_URL}/api/messages`, formData, token);
    };

    useEffect(() => {
        if (messageResult?.success) {
            setNewMessage("");
            handleRemoveImage();
        }
    }, [messageResult]);

    const otherParticipant = activeConversation?.participants?.find((p) => p.id !== currentUserId);

    return (
        <div data-theme="dark" className="dashboard-shell flex-col md:flex-row">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Organization" />

            <div className="flex-1 max-w-7xl mx-auto w-full p-4">
                <div className="chat-panel">
                    <div className={`${activeConversation ? "hidden md:flex" : "flex"} chat-list-pane`}>
                        <ChatSidebar
                            conversations={conversations || []}
                            friends={friendsList}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                            setActiveConversation={setActiveConversation}
                            currentUserId={currentUserId}
                            onFriendClick={handleFriendClick}
                        />
                    </div>

                    <div className={`${activeConversation ? "flex" : "hidden md:flex"} chat-thread`}>
                        {activeConversation ? (
                            <div className="flex-1 flex flex-col overflow-hidden h-full">
                                <header className="chat-header">
                                    <button
                                        type="button"
                                        onClick={() => setActiveConversation(null)}
                                        className="icon-button md:hidden p-2 rounded-full"
                                        aria-label="Back to conversations"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d="m15 18-6-6 6-6" />
                                        </svg>
                                    </button>
                                    <img
                                        src={`${API_URL}/api/user/${otherParticipant?.id}/avatar`}
                                        alt=""
                                        className="chat-avatar"
                                        onError={(e) => {
                                            e.currentTarget.src = DEFAULT_AVATAR;
                                        }}
                                    />
                                    <div>
                                        <h3 className="font-semibold text-primary">{otherParticipant?.name || "Chat"}</h3>
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-moss" aria-hidden="true" />
                                            <p className="text-xs text-status-success-text">Active now</p>
                                        </div>
                                    </div>
                                </header>

                                <div className="flex-1 overflow-y-auto p-4 space-y-3" role="log" aria-live="polite">
                                    {(messages || []).length === 0 ? (
                                        <div className="empty-state h-full flex items-center justify-center">
                                            Start your conversation...
                                        </div>
                                    ) : (
                                        messages.map((msg, idx) => {
                                            const imageSrc = getImageSrc(msg);
                                            return (
                                                <div
                                                    key={msg.id ? `msg-${msg.id}` : `msg-idx-${idx}`}
                                                    className={`chat-bubble ${
                                                        msg.sender_id === currentUserId
                                                            ? "chat-bubble--own"
                                                            : "chat-bubble--other"
                                                    }`}
                                                >
                                                    {imageSrc && (
                                                        <img
                                                            src={imageSrc}
                                                            alt="Sent attachment"
                                                            className="max-w-full rounded-lg mb-2 hover:opacity-90 transition-opacity"
                                                            onError={(e) => {
                                                                e.currentTarget.hidden = true;
                                                            }}
                                                        />
                                                    )}
                                                    {msg.content}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <div className="chat-composer">
                                    {imagePreview && (
                                        <div className="relative inline-block mb-3">
                                            <img
                                                src={imagePreview}
                                                alt="Selected attachment preview"
                                                className="h-20 w-20 object-cover rounded-lg border border-border"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleRemoveImage}
                                                className="badge-removable"
                                                aria-label="Remove attachment"
                                            >
                                                <X size={12} aria-hidden="true" />
                                            </button>
                                        </div>
                                    )}
                                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleImageChange}
                                            accept="image/*"
                                            className="hidden"
                                            aria-label="Attach image"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="icon-button p-2 rounded-xl"
                                            disabled={isSending}
                                            aria-label="Attach image"
                                        >
                                            <Image size={24} aria-hidden="true" />
                                        </button>
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="Type a message..."
                                            aria-label="Message"
                                            className="form-control flex-1 rounded-xl"
                                            disabled={isSending}
                                        />
                                        <button
                                            type="submit"
                                            disabled={(!newMessage.trim() && !selectedImage) || isSending}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-action p-2 sm:px-5 sm:py-2 text-paper hover:bg-action-hover transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            <Send
                                                size={18}
                                                className={isSending ? "motion-safe:animate-pulse" : ""}
                                                aria-hidden="true"
                                            />
                                            <span className="hidden sm:inline">{isSending ? "Sending..." : "Send"}</span>
                                            <span className="sm:hidden sr-only">Send</span>
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center flex-col gap-4 p-6 text-center text-secondary">
                                <div className="chat-empty-icon">
                                    <FaComments size={40} aria-hidden="true" />
                                </div>
                                <div>
                                    <h2 className="font-display text-xl font-semibold text-primary mb-2">
                                        Organization Chat
                                    </h2>
                                    <p className="max-w-xs text-sm">
                                        Select a conversation to start chatting with members or friends.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
