import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import usePostData from "../../../../hooks/PostData.js";
import FriendRequestCard from "./FriendRequestCard";

import { useEffect } from "react";

export default function FriendRequests({ requests, onRespond }) {
    const token = useSelector((state) => state.auth.token);
    const acceptApi = usePostData();
    const declineApi = usePostData();

    const acceptRequest = (senderId) => {
        acceptApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/accept",
            { senderId },
            token,
        );
    };

    const declineRequest = (senderId) => {
        declineApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/decline",
            { senderId },
            token,
        );
    };

    useEffect(() => {
        if (acceptApi.result?.success) {
            toast.success("Friend request accepted");

            if (typeof onRespond === "function") {
                onRespond();
            }
        }
    }, [acceptApi.result, onRespond]);

    useEffect(() => {
        if (declineApi.result?.success) {
            toast.success("Friend request declined");

            if (typeof onRespond === "function") {
                onRespond();
            }
        }
    }, [declineApi.result, onRespond]);

    useEffect(() => {
        if (acceptApi.responseError) {
            toast.error(acceptApi.responseError || "Failed to accept friend request");
        }
    }, [acceptApi.responseError]);

    useEffect(() => {
        if (declineApi.responseError) {
            toast.error(declineApi.responseError || "Failed to decline friend request");
        }
    }, [declineApi.responseError]);

    if (!requests.length)
        return <div className="text-secondary">No pending requests</div>;

    return (
        <div className="space-y-4">
            {requests.map((req) => (
                <FriendRequestCard
                    key={req.user_id}
                    request={req}
                    onAccept={acceptRequest}
                    onDecline={declineRequest}
                />
            ))}
        </div>
    );
}
