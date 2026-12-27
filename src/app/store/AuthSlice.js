import { createSlice } from "@reduxjs/toolkit";

const readStoredAuth = () => {
    const localToken = localStorage.getItem("token");
    const sessionToken = sessionStorage.getItem("token");
    const token = localToken || sessionToken;

    const rawUser = localStorage.getItem("user") || sessionStorage.getItem("user");
    let user = null;

    try {
        if (rawUser && rawUser !== "undefined") {
            user = JSON.parse(rawUser);
        }
    } catch {
        user = null;
    }

    const refreshToken = localStorage.getItem("refreshToken") || sessionStorage.getItem("refreshToken");
    return { token, refreshToken, user };
};

const clearStoredAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("refreshToken");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("refreshToken");
};

const { token: tokenFromStorage, refreshToken: refreshTokenFromStorage, user: userFromStorage } = readStoredAuth();

const initialState = {
    token: tokenFromStorage || null,
    refreshToken: refreshTokenFromStorage || null,
    user: userFromStorage || null,
    isAuthenticated: !!tokenFromStorage && !!userFromStorage,
    loading: false,
    error: null,
    rememberMe: !!localStorage.getItem("token"),
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        loginSuccess: (state, action) => {
            state.loading = false;
            state.token = action.payload.token;
            state.refreshToken = action.payload.refreshToken || null;
            state.user = action.payload.user;
            state.isAuthenticated = !!action.payload.token && !!action.payload.user;
            state.error = null;

            const shouldRemember = action.payload.rememberMe !== false;
            state.rememberMe = shouldRemember;

            clearStoredAuth();

            if (shouldRemember) {
                localStorage.setItem("token", action.payload.token);
                if (action.payload.refreshToken) localStorage.setItem("refreshToken", action.payload.refreshToken);
                localStorage.setItem("user", JSON.stringify(action.payload.user));
            } else {
                sessionStorage.setItem("token", action.payload.token);
                if (action.payload.refreshToken) sessionStorage.setItem("refreshToken", action.payload.refreshToken);
                sessionStorage.setItem("user", JSON.stringify(action.payload.user));
            }
        },
        loginFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
            state.token = null;
            state.refreshToken = null;
            state.user = null;
            state.isAuthenticated = false;
            clearStoredAuth();
        },
        logout: (state) => {
            state.token = null;
            state.refreshToken = null;
            state.user = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
            clearStoredAuth();
        },
    },
});

export const { loginStart, loginSuccess, loginFailure, logout } = authSlice.actions;

export default authSlice.reducer;
