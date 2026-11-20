import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import usePostData from "../../../hooks/PostData.js";
import Navbar from "../../../widgets/navigation/Navbar";
import { validateImageFile } from "../../../utils/fileValidation.js";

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
    FaUpload
} from "react-icons/fa";
import { GiWaterTank } from "react-icons/gi";
import { MdCleanHands } from "react-icons/md";

export default function ComplaintSubmit() {
    const token = useSelector((state) => state.auth.token);
    const navigate = useNavigate();
    const { postData, result, loading, responseError } = usePostData();

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        priority: "Medium",
        address: "",
        img_proof: "",
        latitude: "",
        longitude: "",
    });

    const [imagePreview, setImagePreview] = useState("");
    const [isGettingLocation, setIsGettingLocation] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [formDataToSubmit, setFormDataToSubmit] = useState(null);

    const fileInputRef = useRef(null);
    const activeBlobUrlRef = useRef(null);

    // Safely revoke active blob URL to prevent memory leaks (CQ-05)
    const revokeBlobUrl = () => {
        if (activeBlobUrlRef.current) {
            URL.revokeObjectURL(activeBlobUrlRef.current);
            activeBlobUrlRef.current = null;
        }
    };

    // Cleanup active blob URL on component unmount
    useEffect(() => {
        return () => {
            revokeBlobUrl();
        };
    }, []);

    const categories = [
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

    useEffect(() => {
        if (result?.success) {
            toast.success("Complaint submitted successfully!");
            setTimeout(() => navigate("/home"), 2000);
        }
    }, [result, navigate]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    useEffect(() => {
        if (typeof form.img_proof === "string" && form.img_proof) {
            setImagePreview(form.img_proof);
        } else if (!form.img_proof) {
            revokeBlobUrl();
            setImagePreview("");
        }
    }, [form.img_proof]);

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const validation = await validateImageFile(file);
        if (!validation.valid) {
            toast.error(validation.error);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            return;
        }

        // Revoke prior blob URL before creating a new one
        revokeBlobUrl();

        const previewUrl = URL.createObjectURL(file);
        activeBlobUrlRef.current = previewUrl;
        setImagePreview(previewUrl);

        setForm((prev) => ({
            ...prev,
            img_proof: file,
        }));
    };

    const handleRemoveImage = () => {
        revokeBlobUrl();
        setImagePreview("");
        setForm((prev) => ({
            ...prev,
            img_proof: "",
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const getCurrentLocation = () => {
        setIsGettingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setForm((prev) => ({
                    ...prev,
                    latitude: latitude.toFixed(6),
                    longitude: longitude.toFixed(6),
                }));
                toast.success("Location captured successfully");
                setIsGettingLocation(false);
            },
            () => {
                toast.error("Could not get location. Please enter it manually.");
                setIsGettingLocation(false);
            },
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = form.title.trim();
        const trimmedDescription = form.description.trim();
        const trimmedAddress = form.address.trim();

        if (!trimmedTitle || trimmedTitle.length < 5) {
            return toast.error("Title must be at least 5 characters!");
        }

        if (!trimmedDescription || trimmedDescription.length < 10) {
            return toast.error("Description must be at least 10 characters!");
        }

        if (!form.category) {
            return toast.error("Please select a category!");
        }

        if (!trimmedAddress) {
            return toast.error("Please enter an address!");
        }

        if (!form.img_proof) {
            return toast.error("Please upload an image proof!");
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
        setShowConfirmation(true);
    };

    const handleConfirmSubmit = () => {
        if (formDataToSubmit) {
            postData(import.meta.env.VITE_API_BASE_URL + "/api/complaint/create", formDataToSubmit, token);
            setShowConfirmation(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0f1f] text-white">
            <Navbar />

           

            <div className="max-w-5xl mx-auto px-4 py-8">
       
                <div className="mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                            <FaExclamationTriangle className="text-white text-xl" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                Report an Issue
                            </h1>
                            <p className="text-sm text-gray-400 mt-1">
                                Help us improve your community by reporting
                                problems
                            </p>
                        </div>
                    </div>
                </div>

                {!result?.success && (
                    <form onSubmit={handleSubmit} className="space-y-6">
            
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                         
                            <div className="lg:col-span-2 space-y-6">
                               
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Basic Information
                                    </h2>

                                    <div className="space-y-4">
                                        <input
                                            name="title"
                                            value={form.title}
                                            onChange={handleChange}
                                            placeholder="Enter a descriptive title"
                                            className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                                            required
                                        />

                                        <textarea
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            rows={4}
                                            placeholder="Describe the issue in detail..."
                                            className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition resize-none"
                                            required
                                        />
                                    </div>
                                </div>

                         
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Location Details
                                    </h2>

                                    <div className="space-y-4">
                                        <button
                                            type="button"
                                            onClick={getCurrentLocation}
                                            disabled={isGettingLocation}
                                            className="flex items-center gap-3 text-sm bg-[#0c1322] border border-[#2a3349] px-4 py-3 rounded-lg hover:border-blue-500 transition w-full disabled:opacity-50"
                                        >
                                            {isGettingLocation ? (
                                                <>
                                                    <FaSpinner className="animate-spin text-blue-400" />
                                                    <span>
                                                        Getting your location...
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <FaCrosshairs className="text-blue-400" />
                                                    <span>
                                                        Use My Current Location
                                                    </span>
                                                </>
                                            )}
                                        </button>

                                        {(form.latitude || form.longitude) && (
                                            <div className="bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm">
                                                <p className="text-gray-400 mb-2">
                                                    <span className="text-blue-400 font-semibold">Location Captured:</span>
                                                </p>
                                                <div className="grid grid-cols-2 gap-3 text-xs">
                                                    <div>
                                                        <p className="text-gray-500">Latitude</p>
                                                        <p className="text-white font-mono">{form.latitude || "—"}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-500">Longitude</p>
                                                        <p className="text-white font-mono">{form.longitude || "—"}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <input
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            placeholder="Enter full address"
                                            className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                           
                            <div className="space-y-6">
                               
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Priority Level
                                    </h2>

                                    <div className="space-y-2">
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
                                                className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition ${form.priority === p
                                                        ? p === "Low"
                                                            ? "bg-green-500/20 border border-green-500 text-green-400"
                                                            : p === "Medium"
                                                                ? "bg-yellow-500/20 border border-yellow-500 text-yellow-400"
                                                                : "bg-red-500/20 border border-red-500 text-red-400"
                                                        : "bg-[#0c1322] border border-[#2a3349] text-gray-400 hover:text-white"
                                                    }`}
                                            >
                                                {p} Priority
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Image
                                        <span className="text-red-400 ml-1">
                                            *
                                        </span>
                                    </h2>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        required={!form.img_proof}
                                        onChange={handleFileChange}
                                        className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm text-gray-400"
                                    />
                                    <p className="mt-1.5 text-xs text-gray-500">
                                        Max size: 5 MB. Supported formats: JPEG, PNG, WebP.
                                    </p>

                                    {imagePreview && (
                                        <div className="relative mt-4 group">
                                            <img
                                                src={imagePreview}
                                                alt="preview"
                                                className="w-full h-32 object-cover rounded-lg border border-[#2a3349]"
                                                onError={(e) => {
                                                    e.target.src =
                                                        "https://via.placeholder.com/400x200?text=Invalid+Image+URL";
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={handleRemoveImage}
                                                className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 rounded-lg text-white transition opacity-0 group-hover:opacity-100"
                                            >
                                                <FaTimes className="text-sm" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        
                        <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                Category{" "}
                                <span className="text-red-400 ml-1">*</span>
                            </h2>

                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.value}
                                        type="button"
                                        onClick={() =>
                                            setForm((p) => ({
                                                ...p,
                                                category: cat.value,
                                            }))
                                        }
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${form.category === cat.value
                                                ? "bg-blue-500/20 border border-blue-500 text-blue-400"
                                                : "bg-[#0c1322] border border-[#2a3349] text-gray-400 hover:text-white hover:border-gray-500"
                                            }`}
                                    >
                                        <span className="text-lg">
                                            {cat.icon}
                                        </span>
                                        <span className="truncate font-medium">
                                            {cat.value}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-center pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-12 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl flex items-center gap-3 transition-all hover:shadow-lg hover:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <FaSpinner className="animate-spin" />
                                        Submitting Complaint...
                                    </>
                                ) : (
                                    <>
                                        <FaUpload />
                                        Submit Complaint
                                    </>
                                )}
                            </button>
                        </div>

                      
                        <p className="text-center text-xs text-gray-600">
                            <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span>
                            Resolve it Quick  
                        </p>
                    </form>
                )}
            </div>

            {showConfirmation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setShowConfirmation(false)} />
                    
                    <div className="relative bg-[#1B1C4A] w-full max-w-md rounded-2xl shadow-2xl border border-white/10 p-8">
                        <h3 className="text-2xl font-bold text-white mb-4">Confirm Submission</h3>
                        
                        <div className="space-y-3 mb-6 text-sm">
                            <div className="bg-[#0c1322] rounded-lg p-4 space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Title:</span>
                                    <span className="text-white font-medium">{form.title}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Category:</span>
                                    <span className="text-white font-medium">{form.category}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Priority:</span>
                                    <span className="text-white font-medium">{form.priority}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Address:</span>
                                    <span className="text-white font-medium">{form.address}</span>
                                </div>
                            </div>
                        </div>

                        <p className="text-gray-300 text-sm mb-6">
                            Are you sure you want to submit this complaint? Please review the details above before confirming.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirmation(false)}
                                className="flex-1 px-4 py-3 rounded-lg bg-[#0c1322] border border-[#2a3349] text-white hover:bg-[#1a1f33] transition font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmSubmit}
                                disabled={loading}
                                className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9]  text-white transition font-medium disabled:opacity-50"
                            >
                                {loading ? "Submitting..." : "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
