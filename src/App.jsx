import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import "./App.css";
import RouteSetup from "./app/router/RouteSetup";
import { loginSuccess } from "./app/store/AuthSlice";
import { initTheme } from "./utils/theme";
import { applyPreferences } from "./utils/preferences";

function App() {
    const dispatch = useDispatch();

    useEffect(() => {
        initTheme();
        try {
            const raw = localStorage.getItem("rn-preferences");
            if (raw) applyPreferences(JSON.parse(raw));
        } catch {
            // Ignore storage errors
        }
    }, []);

    useEffect(() => {
        const token =
            localStorage.getItem("token") || sessionStorage.getItem("token");

        const user =
            localStorage.getItem("user") || sessionStorage.getItem("user");

        if (token && user) {
            try {
                dispatch(
                    loginSuccess({
                        token,
                        user: JSON.parse(user),
                        rememberMe: true,
                    }),
                );
            } catch {
                console.error("Failed to restore auth state");
            }
        }
    }, [dispatch]);

    return (
        <>
            <Toaster
                position="top-right"
                reverseOrder={false}
                containerStyle={{ top: 80 }}
            />
            <BrowserRouter>
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
                >
                    Skip to main content
                </a>
                <div id="main-content" tabIndex="-1">
                    <RouteSetup />
                </div>
            </BrowserRouter>
        </>
    );
}

export default App;
