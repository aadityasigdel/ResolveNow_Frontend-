import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import SIDEBAR_MENU from "../../../constants/OrganizationMenu";
import Sidebar from "../../../shared/ui/Sidebar";
import Button from "../../../shared/ui/Button";
import useFetchData from "../../../hooks/FetchData";
import { resolveAvatar } from "../../../utils/avatar";

export default function OrgProfile() {
    const token = useSelector((state) => state.auth.token);
    const userId = useSelector((state) => state.auth.user?.user_id);
    const navigate = useNavigate();

    const [activeMenu, setActiveMenu] = useState("Settings");
    const [document, setDocument] = useState(null);
    const [uploading, setUploading] = useState(false);
    const { fetchData, result, loading, responseError } = useFetchData();

    const loadProfile = useCallback(() => {
        if (token && userId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/org/user/${userId}`, token);
        }
    }, [fetchData, token, userId]);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    useEffect(() => {
        if (responseError) toast.error(responseError);
    }, [responseError]);

    const user = result?.user || result?.data;

    const uploadDocument = async () => {
        if (!document) return toast.error("Choose an image of your registration or license document first.");
        setUploading(true);
        try {
            const body = new FormData();
            body.append("verification_document", document);
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/org/verification-document`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body,
            });
            const data = await response.json();
            if (!response.ok || !data.success) throw new Error(data.message || "Upload failed");
            toast.success("Verification document submitted for review.");
            setDocument(null);
            loadProfile();
        } catch (error) {
            toast.error(error.message || "Unable to upload document");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Organization"
            />

            <main className="dashboard-main">
                <div className="dashboard-container">
                    <header>
                        <h1 className="page-title">Organization Profile</h1>
                        <p className="page-subtitle">View and manage your organization details.</p>
                    </header>

                    {loading && (
                        <div className="flex justify-center py-20" role="status">
                            <div className="spinner" />
                            <span className="sr-only">Loading profile</span>
                        </div>
                    )}

                    {user && (
                        <>
                            <section className="panel panel-body--lg">
                                <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                                    <img
                                        src={resolveAvatar(user.avatar)}
                                        alt={`${user.name}'s avatar`}
                                        className="avatar-lg"
                                    />

                                    <div className="flex-1 text-center md:text-left">
                                        <h2 className="font-display text-2xl font-semibold text-primary">
                                            {user.name}
                                        </h2>
                                        <p className="text-secondary">{user.email}</p>

                                        {user.org_type && (
                                            <span className="status-pill status-pill--info mt-3">{user.org_type}</span>
                                        )}

                                        <div className="mt-4 flex flex-wrap gap-4 justify-center md:justify-start">
                                            <div className="inset-box">Contact: {user.contact_number || "Not set"}</div>
                                            <div className="inset-box">Address: {user.address || "Not set"}</div>
                                        </div>
                                    </div>

                                    <Button onClick={() => navigate("/EditUser")}>Edit Profile</Button>
                                </div>
                            </section>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <section className="panel panel-body lg:col-span-2">
                                    <h3 className="section-title">Organization Description</h3>
                                    <p className="text-secondary leading-relaxed">
                                        {user.org_description || "No organization description provided."}
                                    </p>
                                </section>

                                <section className="panel panel-body">
                                    <h3 className="section-title">Account Information</h3>
                                    <dl className="space-y-4">
                                        <div className="kv-row">
                                            <dt className="kv-label">Role</dt>
                                            <dd className="capitalize">{user.role}</dd>
                                        </div>
                                        <div className="kv-row">
                                            <dt className="kv-label">Member Since</dt>
                                            <dd>
                                                {user.created_at
                                                    ? new Date(user.created_at).toLocaleDateString()
                                                    : "N/A"}
                                            </dd>
                                        </div>
                                    </dl>
                                </section>
                            </div>

                            <section className="panel panel-body mt-8">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <h3 className="section-title">Verification</h3>
                                        <p className="text-secondary text-sm">
                                            Status: <span className="capitalize font-semibold text-primary">{user.organization_verification_status || "pending_verification"}</span>
                                        </p>
                                        <p className="text-secondary text-sm mt-1">Upload a clear image of an official registration or license document.</p>
                                    </div>
                                    {user.verification_document_url && <a className="text-link text-sm" href={user.verification_document_url} target="_blank" rel="noreferrer">View submitted document</a>}
                                </div>
                                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setDocument(event.target.files?.[0] || null)} className="form-control" aria-label="Verification document" />
                                    <Button onClick={uploadDocument} disabled={uploading || !document}>{uploading ? "Uploading..." : "Submit document"}</Button>
                                </div>
                            </section>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
