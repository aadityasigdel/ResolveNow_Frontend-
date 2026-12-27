import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import {
    FaBus,
    FaCrosshairs,
    FaExclamationTriangle,
    FaGraduationCap,
    FaHeartbeat,
    FaLeaf,
    FaRoad,
    FaShieldAlt,
    FaSpinner,
    FaStar,
    FaTimes,
    FaUpload,
} from "react-icons/fa";
import { GiWaterTank } from "react-icons/gi";
import { MdCleanHands } from "react-icons/md";
import { useSelector } from "react-redux";
import usePostData from "../../../hooks/PostData.js";
import { validateImageFile } from "../../../utils/fileValidation.js";

const INITIAL_FORM = {
    title: "",
    description: "",
    category: "",
    priority: "Medium",
    address: "",
    img_proof: "",
    latitude: "",
    longitude: "",
};

const CATEGORIES = [
    { value: "Infrastructure", icon: <FaRoad /> },
    { value: "Sanitation", icon: <MdCleanHands /> },
    { value: "Water Supply", icon: <GiWaterTank /> },
    { value: "Safety", icon: <FaShieldAlt /> },
    { value: "Transport", icon: <FaBus /> },
    { value: "Environment", icon: <FaLeaf /> },
    { value: "Healthcare", icon: <FaHeartbeat /> },
    { value: "Education", icon: <FaGraduationCap /> },
    { value: "Other", icon: <FaStar /> },
];

export default function ComplaintSubmitModal({
    isOpen,
    onClose,
    onSuccess,
}) {
    const token = useSelector((state) => state.auth.token);
    const { postData, loading, responseError } = usePostData();

    const [form, setForm] = useState(INITIAL_FORM);
    const [imagePreview, setImagePreview] = useState("");
    const [isGettingLocation, setIsGettingLocation] = useState(false);
    const [confirmStep, setConfirmStep] = useState(false);
    const [formDataToSubmit, setFormDataToSubmit] = useState(null);

    const fileInputRef = useRef(null);
    const activeBlobUrlRef = useRef(null);

    const revokeBlobUrl = () => {
        if (activeBlobUrlRef.current) {
            URL.revokeObjectURL(activeBlobUrlRef.current);
            activeBlobUrlRef.current = null;
        }
    };

    useEffect(() => {
        return () => revokeBlobUrl();
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !loading) {
                onClose?.();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "auto";
        };
    }, [isOpen, loading, onClose]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const validation = await validateImageFile(file);
        if (!validation.valid) {
            toast.error(validation.error);
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }

        revokeBlobUrl();
        const previewUrl = URL.createObjectURL(file);
        activeBlobUrlRef.current = previewUrl;
        setImagePreview(previewUrl);
        setForm((prev) => ({ ...prev, img_proof: file }));
    };

    const handleRemoveImage = () => {
        revokeBlobUrl();
        setImagePreview("");
        setForm((prev) => ({ ...prev, img_proof: "" }));
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by your browser.");
            return;
        }
        setIsGettingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setForm((prev) => ({
                    ...prev,
                    latitude: latitude.toFixed(6),
                    longitude: longitude.toFixed(6),
                }));
                toast.success("Location captured");
                setIsGettingLocation(false);
            },
            () => {
                toast.error("Could not get location. Please enter address manually.");
                setIsGettingLocation(false);
            },
        );
    };

    const handlePrepareSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = form.title.trim();
        const trimmedDescription = form.description.trim();
        const trimmedAddress = form.address.trim();

        if (!trimmedTitle || trimmedTitle.length < 5) {
            return toast.error("Title must be at least 5 characters.");
        }
        if (!trimmedDescription || trimmedDescription.length < 10) {
            return toast.error("Description must be at least 10 characters.");
        }
        if (!form.category) {
            return toast.error("Please select a category.");
        }
        if (!trimmedAddress) {
            return toast.error("Please enter an address.");
        }
        if (!form.img_proof) {
            return toast.error("Please upload an image proof.");
        }

        if (form.img_proof instanceof File) {
            const validation = await validateImageFile(form.img_proof);
            if (!validation.valid) {
                return toast.error(validation.error);
            }
        }

        const formData = new FormData();
        formData.append("title", trimmedTitle);
        formData.append("description", trimmedDescription);
        formData.append("category", form.category);
        formData.append("priority", form.priority);
        formData.append("address", trimmedAddress);
        if (form.latitude) formData.append("latitude", form.latitude);
        if (form.longitude) formData.append("longitude", form.longitude);
        formData.append("img_proof", form.img_proof);

        setFormDataToSubmit(formData);
        setConfirmStep(true);
    };

    const handleConfirmSubmit = async () => {
        if (!formDataToSubmit) return;

        const res = await postData(
            `${import.meta.env.VITE_API_BASE_URL}/api/complaint/create`,
            formDataToSubmit,
            token,
        );

        if (res?.success) {
            toast.success("Complaint submitted successfully!");
            revokeBlobUrl();
            setForm(INITIAL_FORM);
            setImagePreview("");
            setConfirmStep(false);
            setFormDataToSubmit(null);
            onSuccess?.(res.data);
            onClose?.();
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="complaint-modal-title"
        >
            <div
                className="modal-backdrop"
                onClick={() => !loading && onClose?.()}
            />

            <div className="modal-panel--themed w-full max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-recessed/50">
                    <div className="flex items-center gap-3">
                        <div className="icon-badge w-10 h-10 rounded-xl">
                            <FaExclamationTriangle className="text-base" />
                        </div>
                        <div>
                            <h2
                                id="complaint-modal-title"
                                className="modal-title text-lg"
                            >
                                {confirmStep ? "Review & Confirm" : "Report an Issue"}
                            </h2>
                            <p className="meta-text">
                                {confirmStep
                                    ? "Verify the details before publishing"
                                    : "Share a local problem with your community"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => !loading && onClose?.()}
                        className="icon-button rounded-full p-2"
                        aria-label="Close modal"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="flex-1 overflow-y-auto p-6">
                    {confirmStep ? (
                        <div className="space-y-5">
                            <div className="inset-box p-4 space-y-3">
                                <div className="kv-row divider-b pb-2">
                                    <span className="kv-label">Title</span>
                                    <span className="text-primary font-medium text-right">
                                        {form.title}
                                    </span>
                                </div>
                                <div className="kv-row divider-b pb-2">
                                    <span className="kv-label">Category</span>
                                    <span className="text-primary font-medium">
                                        {form.category}
                                    </span>
                                </div>
                                <div className="kv-row divider-b pb-2">
                                    <span className="kv-label">Priority</span>
                                    <span className="text-primary font-medium">
                                        {form.priority}
                                    </span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Address</span>
                                    <span className="text-primary font-medium text-right">
                                        {form.address}
                                    </span>
                                </div>
                            </div>

                            {imagePreview && (
                                <img
                                    src={imagePreview}
                                    alt="Complaint proof preview"
                                    className="w-full max-h-56 object-cover rounded-xl border border-border"
                                />
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setConfirmStep(false)}
                                    disabled={loading}
                                    className="btn btn-secondary flex-1"
                                >
                                    Back to Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmSubmit}
                                    disabled={loading}
                                    className="btn btn-primary flex-1"
                                >
                                    {loading ? (
                                        <>
                                            <FaSpinner className="animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <FaUpload />
                                            Publish Issue
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handlePrepareSubmit} className="space-y-5">
                            <div className="space-y-4">
                                <div>
                                    <label className="form-label">
                                        Title <span className="text-status-danger-text">*</span>
                                    </label>
                                    <input
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        placeholder="Enter a clear, descriptive title"
                                        className="form-control text-sm"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="form-label">
                                        Description <span className="text-status-danger-text">*</span>
                                    </label>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={3}
                                        placeholder="Describe the issue and its impact..."
                                        className="form-control text-sm resize-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="form-label">
                                    Category <span className="text-status-danger-text">*</span>
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                    {CATEGORIES.map((cat) => (
                                        <button
                                            key={cat.value}
                                            type="button"
                                            onClick={() =>
                                                setForm((p) => ({
                                                    ...p,
                                                    category: cat.value,
                                                }))
                                            }
                                            className={`choice-button py-2.5 px-3 ${
                                                form.category === cat.value
                                                    ? "choice-button--active"
                                                    : ""
                                            }`}
                                        >
                                            <span className="text-base">{cat.icon}</span>
                                            <span className="truncate">{cat.value}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="form-label">Priority</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {["Low", "Medium", "High"].map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        priority: p,
                                                    }))
                                                }
                                                className={`choice-button justify-center py-2.5 px-2 text-xs ${
                                                    form.priority === p
                                                        ? p === "Low"
                                                            ? "choice-button--success"
                                                            : p === "Medium"
                                                              ? "choice-button--warning"
                                                              : "choice-button--danger"
                                                        : ""
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="form-label">Location</label>
                                    <button
                                        type="button"
                                        onClick={getCurrentLocation}
                                        disabled={isGettingLocation}
                                        className="choice-button w-full py-2.5 justify-center"
                                    >
                                        {isGettingLocation ? (
                                            <>
                                                <FaSpinner className="animate-spin text-link" />
                                                <span>Capturing...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FaCrosshairs className="text-link" />
                                                <span>
                                                    {form.latitude
                                                        ? "Location Captured"
                                                        : "Use Current Location"}
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="form-label">
                                    Address <span className="text-status-danger-text">*</span>
                                </label>
                                <input
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    placeholder="Street, landmark, or area"
                                    className="form-control text-sm"
                                    required
                                />
                            </div>

                            <div>
                                <label className="form-label">
                                    Photo Evidence <span className="text-status-danger-text">*</span>
                                </label>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    required={!form.img_proof}
                                    onChange={handleFileChange}
                                    className="form-control text-sm text-secondary"
                                />
                                <p className="meta-text mt-1">
                                    Max 5 MB · JPEG, PNG, or WebP
                                </p>

                                {imagePreview && (
                                    <div className="relative mt-3 group">
                                        <img
                                            src={imagePreview}
                                            alt="Complaint preview"
                                            className="w-full h-36 object-cover rounded-xl border border-border"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleRemoveImage}
                                            className="badge-removable top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                            aria-label="Remove image"
                                        >
                                            <FaTimes className="text-xs" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-2 border-t border-border">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="btn btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary px-6"
                                >
                                    Review & Submit
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
