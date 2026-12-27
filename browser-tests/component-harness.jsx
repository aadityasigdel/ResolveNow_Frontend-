import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import "../src/index.css";
import "../src/App.css";
import { store } from "../src/app/store/Store";
import Button from "../src/shared/ui/Button";
import InputField from "../src/shared/ui/InputField";
import Checkbox from "../src/shared/ui/Checkbox";
import Divider from "../src/shared/ui/Divider";
import SkeletonLoader from "../src/shared/ui/SkeletonLoader";
import Sidebar from "../src/shared/ui/Sidebar";
import Navbar from "../src/widgets/navigation/Navbar";
import ADMIN_MENU from "../src/constants/AdminMenu";

export function Harness() {
    const [checked, setChecked] = useState(false);
    const [activated, setActivated] = useState("none");

    return (
        <Provider store={store}>
            <BrowserRouter>
                <Navbar />
                <div className="app-shell pt-20">
                    <Sidebar
                        menuItems={ADMIN_MENU}
                        activeMenu="Dashboard"
                        headerText="Admin"
                    />
                    <main className="mx-auto max-w-4xl p-6 space-y-10 lg:ml-64">
                        <section data-testid="button-section">
                            <h1 className="text-2xl font-display mb-4">Shared controls</h1>
                            {[
                                "primary",
                                "secondary",
                                "tertiary",
                                "ghost",
                                "danger",
                                "success",
                            ].map((variant) => (
                                <Button
                                    key={variant}
                                    variant={variant}
                                    className="m-1"
                                    onClick={() => setActivated(variant)}
                                >
                                    {variant}
                                </Button>
                            ))}
                            <Button size="sm" className="m-1">Small</Button>
                            <Button size="md" className="m-1">Medium</Button>
                            <Button size="lg" className="m-1">Large</Button>
                            <Button disabled className="m-1">Disabled</Button>
                            <Button loading className="m-1">Save</Button>
                            <p data-testid="activated">Activated: {activated}</p>
                        </section>

                        <section data-testid="field-section" className="space-y-4">
                            <InputField label="Email" type="email" name="email" description="Use a valid email" />
                            <InputField label="Password" type="password" name="password" error="Password is required" required />
                            <Checkbox
                                label="Receive updates"
                                checked={checked}
                                onChange={(event) => setChecked(event.target.checked)}
                            />
                        </section>

                        <section data-testid="divider-section" className="h-24">
                            <Divider text="Or" />
                            <Divider orientation="vertical" className="h-12" />
                        </section>

                        <section data-testid="skeleton-section">
                            <SkeletonLoader className="max-w-xl" />
                        </section>
                    </main>
                </div>
            </BrowserRouter>
        </Provider>
    );
}

createRoot(document.getElementById("root")).render(<Harness />);
