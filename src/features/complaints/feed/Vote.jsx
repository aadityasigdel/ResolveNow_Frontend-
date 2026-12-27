import { useEffect } from "react";
import { useSelector } from "react-redux";
import { FaThumbsUp } from "react-icons/fa";
import usePostData from "../../../hooks/PostData.js";

export default function Vote({ complaintId, onVoteSuccess }) {
    const token = useSelector((state) => state.auth.token);
    const { postData, result, loading: voteLoading } = usePostData();

    useEffect(() => {
        if (result && onVoteSuccess) {
            onVoteSuccess(result);
        }
    }, [result, onVoteSuccess]);

    const handleVote = async () => {
        await postData(
            import.meta.env.VITE_API_BASE_URL + "/api/vote",
            { complaintId },
            token,
        );
    };

    return (
        <button
            onClick={handleVote}
            disabled={voteLoading}
            className="text-rust hover:text-rust-hover font-bold gap-x-1 flex disabled:opacity-50"
        >
            <FaThumbsUp /> {voteLoading ? "Voting..." : "Vote"}
        </button>
    );
}
