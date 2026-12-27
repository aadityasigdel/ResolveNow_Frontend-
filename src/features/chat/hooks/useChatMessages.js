import { useEffect, useState } from "react";
import useFetchData from "../../../hooks/FetchData";

const API_URL = import.meta.env.VITE_API_BASE_URL + "";

export function useChatMessages(token, activeConversation) {
    const { fetchData, result, loading } = useFetchData();
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        if (token && activeConversation) {
            fetchData(
                `${API_URL}/api/messages/${activeConversation.id}`,
                token
            );
        }
    }, [fetchData, token, activeConversation]);

    useEffect(() => {
        if (result?.data) {
            setMessages(result.data);
        }
    }, [result]);

    return { messages, setMessages, loading };
}
