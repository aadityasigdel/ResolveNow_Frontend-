import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess, logout } from "../app/store/AuthSlice";

const readRefreshToken = () => localStorage.getItem("refreshToken") || sessionStorage.getItem("refreshToken");
const persistToken = (token) => {
    const storage = localStorage.getItem("refreshToken") ? localStorage : sessionStorage;
    storage.setItem("token", token);
};

let refreshPromise = null;

const refreshAccessToken = (refreshToken) => {
    if (!refreshPromise) {
        refreshPromise = fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
        })
            .then(async (response) => ({
                ok: response.ok,
                data: await response.json().catch(() => ({})),
            }))
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
};

export default function useFetchData() {
    const dispatch = useDispatch();
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [statusCode, setStatusCode] = useState(null);

    const fetchData = useCallback(async (url, token = null) => {
        setLoading(true);
        setResponseError(null);
        setStatusCode(null);

        try {
            const headers = {
                "Content-Type": "application/json",
            };

            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            let response = await fetch(url, { headers });

            if (response.status === 401 && token && readRefreshToken()) {
                const refreshToken = readRefreshToken();
                const { ok: refreshOk, data: refreshData } = await refreshAccessToken(refreshToken);

                if (refreshOk && refreshData.token) {
                    persistToken(refreshData.token);
                    if (refreshData.refreshToken) {
                        const storage = localStorage.getItem("refreshToken") ? localStorage : sessionStorage;
                        storage.setItem("refreshToken", refreshData.refreshToken);
                    }
                    const rawUser = localStorage.getItem("user") || sessionStorage.getItem("user");
                    const user = rawUser ? JSON.parse(rawUser) : null;
                    dispatch(loginSuccess({ token: refreshData.token, refreshToken: refreshData.refreshToken, user }));
                    headers.Authorization = `Bearer ${refreshData.token}`;
                    response = await fetch(url, { headers });
                } else {
                    // Do not clear a session refreshed successfully by another request.
                    if (readRefreshToken() === refreshToken) dispatch(logout());
                }
            }

            setStatusCode(response.status);

            const text = await response.text();
            let data;
            try {
                data = text ? JSON.parse(text) : {};
            } catch {
                data = { message: text };
            }

            if (!response.ok) {
               
                if (response.status === 401) {
                    setResponseError("Session expired. Please login again.");
                } else {
                    setResponseError(data.message || data.error || "Unable to load data right now. Please try again.");
                }
                return null;
            }

            setResult(data);
            return data;
        } catch (error) {
            setResponseError(error.message || "Network connection failed");
            return null;
        } finally {
            setLoading(false);
        }
    }, [dispatch]);

    return {
        fetchData,
        result,
        responseError,
        loading,
        statusCode,
    };
}
