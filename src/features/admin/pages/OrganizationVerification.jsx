import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useFetchData from "../../../hooks/FetchData";
import usePatchData from "../../../hooks/PatchData";
import Sidebar from "../../../shared/ui/Sidebar";

const API = import.meta.env.VITE_API_BASE_URL;

export default function OrganizationVerification() {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading } = useFetchData();
    const { patchData, loading: saving } = usePatchData();
    const [notes, setNotes] = useState({});
    const load = useCallback(
        () => fetchData(`${API}/admin/organizations/verifications`, token),
        [fetchData, token]
    );

    useEffect(() => { if (token) load(); }, [load, token]);

    const review = async (id, status) => {
        const response = await patchData(`${API}/admin/organizations/${id}/verification`, { status, note: notes[id] || "" }, token);
        if (response?.success) { toast.success(`Organization ${status}`); load(); }
    };

    return <div data-theme="dark" className="dashboard-shell">
        <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />
        <main className="dashboard-main"><div className="dashboard-container">
            <header><h1 className="page-title">Organization Verification</h1><p className="page-subtitle">Review organizations before they receive citizen complaints.</p></header>
            <section className="panel overflow-hidden">
                {loading ? <p className="empty-state">Loading organizations...</p> : (result?.organizations || []).map((org) => <article key={org.user_id} className="border-b border-border p-6 last:border-b-0">
                    <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                        <div><div className="flex items-center gap-3"><h2 className="text-primary text-lg font-semibold">{org.name}</h2><span className="status-pill status-pill--info">{org.organization_verification_status}</span></div><p className="text-secondary text-sm mt-1">{org.email}</p><p className="text-secondary text-sm mt-3">{org.org_type || "Organization type not provided"}</p><p className="text-secondary text-sm mt-1 max-w-2xl">{org.org_description || "No description provided."}</p>{org.verification_document_url && <a className="text-link text-sm inline-block mt-3" href={org.verification_document_url} target="_blank" rel="noreferrer">View verification document</a>}</div>
                        <div className="w-full lg:w-80 space-y-3"><textarea aria-label={`Review note for ${org.name}`} className="form-control min-h-20 w-full" placeholder="Review note" value={notes[org.user_id] || ""} onChange={(e) => setNotes((old) => ({ ...old, [org.user_id]: e.target.value }))} /><div className="flex flex-wrap gap-2">{["verified", "rejected", "suspended"].map((status) => <button key={status} type="button" disabled={saving} onClick={() => review(org.user_id, status)} className="btn btn-secondary capitalize">{status}</button>)}</div></div>
                    </div>
                </article>) }
            </section>
        </div></main>
    </div>;
}
