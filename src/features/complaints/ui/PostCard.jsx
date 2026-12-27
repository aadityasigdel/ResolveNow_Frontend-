import React, { useEffect, useRef, useState } from "react";
import {
    FaCheckCircle,
    FaClock,
    FaCloudUploadAlt,
    FaCommentDots,
    FaEllipsisV,
    FaExclamationTriangle,
    FaRegEdit,
    FaTimes,
} from "react-icons/fa";

import { MdDeleteForever } from "react-icons/md";
import { TbFileReport } from "react-icons/tb";
import { TiTick } from "react-icons/ti";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useDeleteData from "../../../hooks/DeleteData";
import usePostData from "../../../hooks/PostData";
import FlagComplaintModal from "../feed/FlagComplaintModal";
import ReportModal from "../feed/ReportModal";
import Review from "../feed/Review";
import Vote from "../feed/Vote";

const statusStyles = {
    Resolved: { text: "text-status-success-text", dot: "bg-moss" },
    "In Progress": { text: "text-accent", dot: "bg-rust" },
    default: { text: "text-secondary", dot: "bg-muted" },
};

const PostCard = React.memo(function PostCard({
    complaintId,
    user,
    avatar,
    timeAgo,
    distance,
    title,
    description,
    critical,
    votes,
    reviews,
    status,
    onVoteSuccess,
    hasImage,
    showMenuOption = false,
    userId,
    onDeleteSuccess,
    onReviewSuccess,
    onLoadReviewCount,
}) {
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const currentUser = useSelector((state) => state.auth.user);
    const isOwner = currentUser && currentUser.user_id === userId;

    const {
        deleteData: deleteComplaint,
        responseError: deleteError,
    } = useDeleteData();
    const {
        postData: postResolve,
        responseError: resolveError,
    } = usePostData();

    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showFlagModal, setShowFlagModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [avatarSrc, setAvatarSrc] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [toast, setToast] = useState(null);
    const [resolveImage, setResolveImage] = useState(null);

    const showToast = (message, type = "error") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    };

    const cardRef = useRef(null);
    const menuRef = useRef(null);

    const handleDelete = async () => {
        try {
            setActionLoading("delete");
            await deleteComplaint(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/${complaintId}`,
                token,
            );

            if (!deleteError) {
                setShowMenu(false);
                setShowDeleteConfirm(false);
                if (onDeleteSuccess) onDeleteSuccess(complaintId);
            } else {
                const errorMessage = deleteError;
                if (errorMessage?.toLowerCase().includes("foreign key")) {
                    showToast("Cannot delete reported complaints");
                } else {
                    showToast(errorMessage || "Failed to delete post");
                }
            }
        } catch (err) {
            showToast(err.message || "Failed to delete post");
        } finally {
            setActionLoading(null);
        }
    };

    const openDeleteConfirm = () => {
        setShowMenu(false);
        setShowDeleteConfirm(true);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!avatar) {
            setAvatarSrc("/default-avatar.png");
            return;
        }
        if (typeof avatar === "string") {
            setAvatarSrc(
                avatar.startsWith("data:")
                    ? avatar
                    : `data:image/png;base64,${avatar}`,
            );
        } else {
            setAvatarSrc("/default-avatar.png");
        }
    }, [avatar]);

    useEffect(() => {
        if (!hasImage) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1, rootMargin: "200px" },
        );

        if (cardRef.current) observer.observe(cardRef.current);

        return () => observer.disconnect();
    }, [hasImage]);

    useEffect(() => {
        if (!complaintId || !isVisible || !hasImage) return;

        let objectUrl;
        const fetchImage = async () => {
            try {
                setImageLoading(true);

                const response = await fetch(
                    `${import.meta.env.VITE_API_BASE_URL}/api/post/${complaintId}/image`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    },
                );

                if (!response.ok) throw new Error("No image");

                const blob = await response.blob();
                objectUrl = URL.createObjectURL(blob);
                setImageSrc(objectUrl);
            } catch {
                setImageSrc(null);
            } finally {
                setImageLoading(false);
            }
        };

        fetchImage();

        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [complaintId, isVisible, hasImage, token]);

    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === "Escape") setShowComments(false);
        };
        if (showComments) {
            document.addEventListener("keydown", handleEsc);
            document.body.style.overflow = "hidden";
        }
        return () => {
            document.removeEventListener("keydown", handleEsc);
            document.body.style.overflow = "auto";
        };
    }, [showComments]);

    const statusStyle = statusStyles[status] || statusStyles.default;

    return (
        <>
            <div
                ref={cardRef}
                className={`feed-card ${critical ? "feed-card--critical" : ""}`}
            >
                <div className="p-5 flex justify-between items-start">
                    <button
                        onClick={() => userId && navigate(`/user/${userId}`)}
                        className={`flex items-center gap-3 text-left ${userId ? "hover:opacity-80 cursor-pointer" : "cursor-default"} transition-opacity`}
                    >
                        <img
                            src={avatarSrc}
                            alt={user || "User"}
                            className="w-10 h-10 rounded-full object-cover border border-border flex-shrink-0"
                            onError={(e) => {
                                e.target.onerror = null;
                                setAvatarSrc("/default-avatar.png");
                            }}
                        />
                        <div>
                            <p className="font-medium text-primary hover:underline">
                                {user}
                            </p>
                            <p className="text-xs text-muted">
                                {timeAgo || "Just now"}{distance && ` · ${distance} away`}
                            </p>
                        </div>
                    </button>

                    <div className="flex items-center gap-2">
                        {critical && (
                            <span className="badge-critical">
                                Critical
                            </span>
                        )}

                        {showMenuOption && (
                            <div className="relative" ref={menuRef}>
                                <button
                                    onClick={() => setShowMenu(!showMenu)}
                                    className="icon-button rounded-full"
                                >
                                    <FaEllipsisV />
                                </button>

                                {showMenu && (
                                    <div className="dropdown-panel absolute right-0 mt-2 w-52 z-[70] animate-in fade-in slide-in-from-top-2 duration-200">
                                        {isOwner && (
                                            <>
                                                <button
                                                    onClick={() =>
                                                        setShowResolveModal(true)
                                                    }
                                                    disabled={
                                                        actionLoading === "resolve"
                                                    }
                                                    className="dropdown-item text-moss"
                                                >
                                                    <TiTick />{" "}
                                                    {actionLoading === "resolve"
                                                        ? "Resolving..."
                                                        : "Mark as Resolved"}
                                                </button>

                                                <div className="border-t border-paper/10" />
                                            </>
                                        )}
                                        {isOwner &&
                                            ![
                                                "Reported",
                                                "Noticed",
                                                "Resolved",
                                                "Declined",
                                            ].includes(status) && (
                                                <button
                                                    onClick={openDeleteConfirm}
                                                    disabled={
                                                        actionLoading === "delete"
                                                    }
                                                    className="dropdown-item text-danger"
                                                >
                                                    <MdDeleteForever />
                                                    {actionLoading === "delete"
                                                        ? "Deleting..."
                                                        : "Delete Post"}
                                                </button>
                                            )}

                                        {isOwner && (
                                            <button
                                                onClick={() => {
                                                    setShowMenu(false);
                                                    setShowReportModal(true);
                                                }}
                                                className="dropdown-item text-info"
                                            >
                                                <TbFileReport /> Report Complaint
                                            </button>
                                        )}

                                        {!isOwner && (
                                            <button
                                                onClick={() => {
                                                    setShowMenu(false);
                                                    setShowFlagModal(true);
                                                }}
                                                className="dropdown-item text-warning"
                                            >
                                                <TbFileReport /> Flag Complaint
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="px-5 pb-5">
                    <h2 className="font-display text-xl sm:text-[1.4rem] font-semibold tracking-[-0.02em] text-primary mb-2">
                        {title || "Untitled issue"}
                    </h2>

                    <p className="text-secondary leading-relaxed text-sm max-w-[65ch]">
                        {description || "No description was provided."}
                    </p>
                </div>

                {hasImage && (
                    <div className="relative min-h-[224px] bg-recessed border-t border-border-subtle">
                        {imageLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center text-muted">
                                <div className="animate-pulse text-sm">
                                    Loading image...
                                </div>
                            </div>
                        ) : imageSrc ? (
                            <img
                                src={imageSrc}
                                alt={title}
                                className="w-full h-auto max-h-[420px] object-cover transition-opacity duration-300"
                            />
                        ) : null}
                    </div>
                )}

                <div className="px-5 py-3.5 feed-card-section flex justify-between items-center bg-recessed/40">
                    <div className="flex items-center gap-5">
                        <div className="flex items-center gap-2">
                            <Vote
                                complaintId={complaintId}
                                onVoteSuccess={onVoteSuccess}
                            />
                            <span className="text-primary text-sm font-medium tabular-nums">
                                {votes || 0}
                            </span>
                        </div>

                        <button
                            onClick={() => setShowComments(true)}
                            className="text-sm transition text-secondary hover:text-primary cursor-pointer"
                        >
                            {reviews || 0} comments
                        </button>

                        {!isOwner && (
                            <button
                                onClick={() => setShowFlagModal(true)}
                                className="text-sm transition text-muted hover:text-danger cursor-pointer"
                                title="Flag complaint"
                            >
                                Flag
                            </button>
                        )}
                    </div>

                    <span className={`text-xs px-2.5 py-1 font-medium flex items-center gap-1.5 ${statusStyle.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                        {status || "Posted"}
                    </span>
                </div>
            </div>

            {toast && (
                <div
                    className={`toast-base ${
                        toast.type === "success" ? "toast-success" : "toast-error"
                    }`}
                >
                    <span className="text-lg">
                        {toast.type === "success" ? (
                            <FaCheckCircle />
                        ) : (
                            <FaExclamationTriangle />
                        )}
                    </span>
                    <p>{toast.message}</p>
                    <button
                        onClick={() => setToast(null)}
                        className="ml-2 opacity-60 hover:opacity-100 transition-opacity text-xs"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}

            {showComments && (
                <div className="modal-overlay">
                    <div
                        className="modal-backdrop"
                        onClick={() => setShowComments(false)}
                    />

                    <div className="modal-panel--themed w-full max-w-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200 p-0">
                        <div className="flex justify-between items-center px-6 py-4 border-b border-line-strong">
                            <h3 className="modal-title text-lg flex items-center gap-2">
                                <FaCommentDots /> Comments & Reviews
                            </h3>
                            <button
                                onClick={() => setShowComments(false)}
                                className="icon-button rounded-full"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
                            <Review
                                complaintId={complaintId}
                                onReviewSuccess={onReviewSuccess}
                                onLoadReviewCount={onLoadReviewCount}
                            />
                        </div>
                    </div>
                </div>
            )}

            {showResolveModal && (
                <div className="modal-overlay">
                    <div
                        className="modal-backdrop"
                        onClick={() => {
                            setShowResolveModal(false);
                            setResolveImage(null);
                        }}
                    />

                    <div className="modal-panel--themed overflow-hidden">
                        <div className="mb-6">
                            <h2 className="modal-title text-xl flex items-center gap-2">
                                Resolution Proof
                            </h2>
                            <p className="modal-text mt-1">
                                Please upload an image showing the completed
                                work.
                            </p>
                        </div>

                        {!resolveImage ? (
                            <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-line-strong rounded-2xl cursor-pointer hover:border-moss/50 hover:bg-moss/5 transition-all group">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <p className="text-sm flex gap-x-2 text-secondary">
                                        <FaCloudUploadAlt /> Click to upload or
                                        drag and drop
                                    </p>
                                </div>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) =>
                                        e.target.files?.[0] &&
                                        setResolveImage(e.target.files[0])
                                    }
                                />
                            </label>
                        ) : (
                            <div className="relative group rounded-2xl overflow-hidden border border-line-strong bg-ink">
                                <img
                                    src={URL.createObjectURL(resolveImage)}
                                    alt="Preview"
                                    onLoad={(e) =>
                                        URL.revokeObjectURL(e.target.src)
                                    }
                                    className="w-full h-44 object-contain transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-ink/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                                    <button
                                        onClick={() => setResolveImage(null)}
                                        className="bg-danger hover:bg-danger-hover text-paper px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider"
                                    >
                                        Remove & Replace
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => {
                                    setShowResolveModal(false);
                                    setResolveImage(null);
                                }}
                                className="btn btn-secondary flex-1"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={async () => {
                                    if (!resolveImage)
                                        return showToast(
                                            "Please upload image proof",
                                        );

                                    try {
                                        setActionLoading("resolve");
                                        const formData = new FormData();
                                        formData.append(
                                            "complaintId",
                                            complaintId,
                                        );
                                        formData.append(
                                            "img_proof",
                                            resolveImage,
                                        );

                                        const res = await postResolve(
                                            `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report/resolve`,
                                            formData,
                                            token,
                                        );

                                        if (res) {
                                            showToast(
                                                "Resolved successfully!",
                                                "success",
                                            );
                                            setShowResolveModal(false);
                                            setResolveImage(null);
                                        } else {
                                            showToast(
                                                resolveError ||
                                                    "Failed to resolve",
                                            );
                                        }
                                    } catch (err) {
                                        showToast(
                                            err.message || "Failed to resolve",
                                        );
                                    } finally {
                                        setActionLoading(null);
                                    }
                                }}
                                disabled={
                                    actionLoading === "resolve" || !resolveImage
                                }
                                className="btn btn-primary flex-[1.5]"
                            >
                                {actionLoading === "resolve" ? (
                                    <span className="flex items-center justify-center gap-2">
                                        Processing...
                                    </span>
                                ) : (
                                    "Confirm Resolve"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteConfirm && (
                <div className="modal-overlay">
                    <div
                        className="modal-backdrop"
                        onClick={() => setShowDeleteConfirm(false)}
                    />

                    <div className="modal-panel--themed">
                        <h2 className="modal-title text-xl">Delete Complaint</h2>
                        <p className="modal-text">
                            Are you sure you want to delete this complaint? This action cannot be undone.
                        </p>

                        <div className="modal-actions">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={actionLoading === "delete"}
                                className="btn btn-secondary flex-1"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDelete}
                                disabled={actionLoading === "delete"}
                                className="btn btn-danger flex-[1.2]"
                            >
                                {actionLoading === "delete" ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showReportModal && (
                <ReportModal
                    isOpen={true}
                    complaintId={complaintId}
                    onClose={() => setShowReportModal(false)}
                    onSuccess={() => {
                        setShowReportModal(false);
                        showToast("Complaint reported successfully", "success");
                    }}
                />
            )}

            {showFlagModal && (
                <FlagComplaintModal
                    isOpen={true}
                    complaintId={complaintId}
                    onClose={() => setShowFlagModal(false)}
                    onSuccess={() => {
                        setShowFlagModal(false);
                        showToast("Flag submitted for moderation", "success");
                    }}
                />
            )}
        </>
    );
});

export default PostCard;
