import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Provider } from "react-redux";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App";
import { store } from "./app/store/Store";

const application = (
    <Provider store={store}>
        <App />
    </Provider>
);

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            {application}
        </GoogleOAuthProvider>
    </StrictMode>
);
