import Button from "../../../../../../shared/ui/Button";
import UserInfoRow from "./UserInfoRow";

const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

export default function UserCard({ user, onEdit }) {
    const isOrganization = user.role === "organization";
    const verificationStatus = user.organization_verification_status || (isOrganization ? "pending_verification" : null);
    return (
        <article className="panel overflow-hidden">
            <header className="bg-control px-6 py-7 border-b border-border flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="avatar-initial" aria-hidden="true">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="flex-1">
                    <h2 className="font-display text-2xl font-semibold text-primary">
                        {user.name || "Unknown User"}
                    </h2>
                    <p className="text-secondary">User ID: {user.user_id || user.id || "N/A"}</p>
                </div>
                <span className="status-pill status-pill--info capitalize self-start">{user.role}</span>
            </header>

            <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                    <UserInfoRow label="Full Name" value={user.name} isImportant />
                    <UserInfoRow label="Email" value={user.email} />
                    <UserInfoRow label="Contact Number" value={user.contact_number} />
                    <UserInfoRow label="Member Since" value={formatDate(user.created_at)} />
                    <UserInfoRow label="Account status" value={user.is_blocked ? "Blocked" : user.is_active === false ? "Inactive" : "Active"} />
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-border bg-control p-4"><p className="kv-label">Complaints submitted</p><p className="mt-2 text-2xl font-semibold text-primary">{user.complaints_submitted ?? 0}</p></div>
                    <div className="rounded-xl border border-border bg-control p-4"><p className="kv-label">Reports received</p><p className="mt-2 text-2xl font-semibold text-primary">{user.reports_received ?? 0}</p></div>
                    <div className="rounded-xl border border-border bg-control p-4"><p className="kv-label">Moderation reports</p><p className="mt-2 text-2xl font-semibold text-primary">{user.moderation_reports_made ?? 0}</p></div>
                </div>
                <section className="mt-6 rounded-xl border border-border overflow-hidden">
                    <div className="bg-control px-4 py-3 border-b border-border">
                        <h3 className="text-sm font-semibold text-primary">Moderation activity</h3>
                        <p className="text-xs text-secondary mt-1">Posts this account has flagged for administrator review.</p>
                    </div>
                    {(user.recent_moderation_reports?.length) ? <div className="divide-y divide-border">
                        {(user.recent_complaints || []).map((complaint) => <div key={`submitted-${complaint.complaint_id}`} className="px-4 py-3 flex items-center justify-between gap-4"><div><p className="text-sm font-medium text-primary">{complaint.title || "Untitled complaint"}</p><p className="text-xs text-secondary">Submitted by this user</p></div><span className="status-pill status-pill--neutral capitalize">{complaint.status || "Unknown"}</span></div>)}
                        {(user.recent_moderation_reports || []).map((report) => <div key={`flag-${report.flag_id}`} className="px-4 py-3 flex items-center justify-between gap-4"><div><p className="text-sm font-medium text-primary">{report.title || "Untitled post"}</p><p className="text-xs text-secondary">Flag reason: {report.reason || "Not provided"}</p></div><span className="status-pill status-pill--info capitalize">{report.status || "Pending"}</span></div>)}
                    </div> : <p className="px-4 py-5 text-sm text-secondary">No moderation reports are linked to this account yet.</p>}
                </section>

                {isOrganization && <section className="mt-6 rounded-xl border border-border bg-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="section-title">Organization verification</h3>
                        <span className={`status-pill ${verificationStatus === "verified" ? "status-pill--success" : verificationStatus === "rejected" ? "status-pill--danger" : "status-pill--warning"} capitalize`}>{verificationStatus.replaceAll("_", " ")}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-sm">
                        <div><p className="kv-label">Organization type</p><p className="text-primary mt-1">{user.org_type || "Not provided"}</p></div>
                        <div><p className="kv-label">Address</p><p className="text-primary mt-1">{user.address || "Not provided"}</p></div>
                    </div>
                    <p className="text-secondary text-sm mt-4">{user.org_description || "No organization description provided."}</p>
                    {user.verification_document_url && <a className="text-link text-sm inline-block mt-4" href={user.verification_document_url} target="_blank" rel="noreferrer">Open verification document</a>}
                    {user.verification_review_note && <p className="text-secondary text-sm mt-3">Review note: {user.verification_review_note}</p>}
                </section>}

            <footer className="mt-6 pt-5 border-t border-border flex flex-wrap gap-3">
                <Button onClick={onEdit}>Edit User</Button>
                {isOrganization && <Button variant="secondary" onClick={() => window.history.back()}>Back to users</Button>}
            </footer>
            </div>
        </article>
    );
}
