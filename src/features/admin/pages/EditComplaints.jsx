import { useEffect, useId, useState } from "react";
import { toast } from "react-hot-toast";
import { IoMdArrowRoundBack } from "react-icons/io";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import useFetchData from "../../../hooks/FetchData";
import usePutData from "../../../hooks/PutData";
import usePostData from "../../../hooks/PostData";
import useDynamicFetchData from "../../../hooks/DynamicFetchData";
import Button from "../../../shared/ui/Button";

const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const STATUSES = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Reopened", "Declined"];

const EMPTY_FORM = {
    title: "",
    description: "",
    category: "",
    priority: "",
    status: "",
};

export default function EditComplaint() {
    const { complaintId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const uid = useId();

    const { fetchData, result } = useFetchData();
    const { putData, loading: saving, responseError } = usePutData();
    const { postData: assignComplaint, loading: assigning } = usePostData();
    const { fetchData: fetchAssignees, result: assigneeData } = useDynamicFetchData();

    const [form, setForm] = useState(EMPTY_FORM);
    const [assigneeId, setAssigneeId] = useState("");
    const [assignees, setAssignees] = useState([]);

    useEffect(() => {
        if (token && complaintId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`, token);
            fetchAssignees({
                url: `${import.meta.env.VITE_API_BASE_URL}/admin/user?limit=100`,
                token,
            });
        }
    }, [complaintId, fetchAssignees, fetchData, token]);

    useEffect(() => {
        if (result?.complaint) {
            const c = result.complaint;
            setForm({
                title: c.title || "",
                description: c.description || "",
                category: c.category || "",
                priority: c.priority || "",
                status: c.status || "",
            });
        }
    }, [result]);

    useEffect(() => {
        if (assigneeData?.success) {
            setAssignees((assigneeData.users || []).filter((user) =>
                ["organization", "admin"].includes(user.role) && user.is_active !== false && !user.is_blocked
            ));
        }
    }, [assigneeData]);

    useEffect(() => {
        if (responseError) toast.error(responseError);
    }, [responseError]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        await putData(`${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`, form, token);

        toast.success("Complaint updated successfully!");
        navigate(`/admin/complaint/${complaintId}`);
    };

    const handleAssign = async () => {
        if (!assigneeId) return toast.error("Select an assignee first");
        const response = await assignComplaint(
            `${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}/assign`,
            { assigneeId: Number(assigneeId) },
            token,
        );
        if (response?.success) toast.success("Complaint assigned successfully");
    };

    return (
        <div data-theme="dark" className="app-shell">
            <div className="max-w-3xl mx-auto p-6">
                <header className="flex items-center gap-4 mb-6">
                    <button type="button" onClick={() => navigate(-1)} className="icon-button p-2" aria-label="Go back">
                        <IoMdArrowRoundBack aria-hidden="true" />
                    </button>
                    <h1 className="page-title">Edit Complaint</h1>
                </header>

                <form onSubmit={handleSubmit} className="panel panel-body space-y-4">
                    <div>
                        <label htmlFor={`${uid}-title`} className="form-label">
                            Title
                        </label>
                        <input
                            id={`${uid}-title`}
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            className="form-control"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor={`${uid}-assignee`} className="form-label">Assign to organization/admin</label>
                        <div className="flex gap-3">
                            <select id={`${uid}-assignee`} value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="form-control">
                                <option value="">Select assignee</option>
                                {assignees.map((user) => <option key={user.user_id} value={user.user_id}>{user.name} ({user.role})</option>)}
                            </select>
                            <Button type="button" onClick={handleAssign} isLoading={assigning}>Assign</Button>
                        </div>
                    </div>

                    <div>
                        <label htmlFor={`${uid}-description`} className="form-label">
                            Description
                        </label>
                        <textarea
                            id={`${uid}-description`}
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            className="form-control"
                            rows={4}
                        />
                    </div>

                    <div>
                        <label htmlFor={`${uid}-category`} className="form-label">
                            Category
                        </label>
                        <input
                            id={`${uid}-category`}
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            className="form-control"
                        />
                    </div>

                    <div>
                        <label htmlFor={`${uid}-priority`} className="form-label">
                            Priority
                        </label>
                        <select
                            id={`${uid}-priority`}
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            className="form-control"
                        >
                            {PRIORITIES.map((p) => (
                                <option key={p} value={p}>
                                    {p}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor={`${uid}-status`} className="form-label">
                            Status
                        </label>
                        <select
                            id={`${uid}-status`}
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="form-control"
                        >
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={() => navigate(-1)}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={saving}>
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
