import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import useFetchData from "../../../hooks/FetchData";
import usePutData from "../../../hooks/PutData";

import EditUserForm from "../ui/AdminLayout/User/EditUser/EditUserForm";

export default function EditUser() {
    const { userId, role } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result } = useFetchData();
    const { putData, loading: saving, responseError } = usePutData();

    const [form, setForm] = useState({
        name: "",
        contact_number: "",
        address: "",
        bio: "",
        org_type: "",
        org_description: "",
    });

    useEffect(() => {
        if (token) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`,
                token,
            );
        }
    }, [fetchData, userId, token]);

    useEffect(() => {
        if (result?.user || result?.data) {
            const u = result.user || result.data;
            setForm({
                name: u.name || "",
                contact_number: u.contact_number || "",
                address: u.address || "",
                bio: u.bio || "",
                org_type: u.org_type || "",
                org_description: u.org_description || "",
            });
        }
    }, [result]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await putData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`,
            form,
            token,
        );
        navigate(-1);
    };

    return (
        <div data-theme="dark" className="dashboard-shell">
            <main className="dashboard-main"><div className="dashboard-container max-w-4xl">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
                    <div className="flex items-center gap-4">
                    <button type="button" onClick={() => navigate(-1)} className="icon-button p-2" aria-label="Go back">
                        <span aria-hidden="true">←</span>
                    </button>
                    <div><p className="eyebrow">ADMIN / USER MANAGEMENT</p><h1 className="page-title">Edit profile</h1><p className="page-subtitle">Update identity and organization information.</p></div>
                    </div>
                    <span className="status-pill status-pill--info capitalize">{role || "user"}</span>
                </header>

                <EditUserForm
                    role={role}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    saving={saving}
                    error={responseError}
                    onCancel={() => navigate(-1)}
                />
            </div></main>
        </div>
    );
}
