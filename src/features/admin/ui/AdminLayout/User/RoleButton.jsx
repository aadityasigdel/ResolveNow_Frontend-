import { useEffect, useRef, useState } from "react";
import { FaBuilding, FaCrown, FaEllipsisV, FaUser } from "react-icons/fa";

const ROLES = [
    { key: "admin", label: "Admin", icon: FaCrown, desc: "Full system access", pill: "status-pill--info" },
    {
        key: "organization",
        label: "Organization",
        icon: FaBuilding,
        desc: "Post and manage events",
        pill: "status-pill--success",
    },
    { key: "user", label: "User", icon: FaUser, desc: "Browse and attend events", pill: "status-pill--neutral" },
];

export default function RoleButton({ user, onSwitch, onToggleBlock, currentUserId, disabled }) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const handleRoleSelect = (roleKey) => {
        if (roleKey !== user.role) {
            onSwitch(user.user_id, roleKey, user);
        }
        setIsOpen(false);
    };

    const canToggleBlock = user.user_id !== currentUserId;
    const isBlocked = user.is_blocked === true;

    const handleToggleBlock = () => {
        if (!canToggleBlock || !onToggleBlock) return;
        onToggleBlock(user.user_id, !isBlocked);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                disabled={disabled}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-label={`Manage ${user.name}`}
                className="pager-button w-10 h-10 flex items-center justify-center rounded-full"
            >
                <FaEllipsisV aria-hidden="true" />
            </button>

            {isOpen && (
                <div className="menu-panel" role="menu">
                    <div className="menu-heading">Change user role</div>

                    {ROLES.map((role) => {
                        const isCurrent = user.role === role.key;
                        return (
                            <button
                                key={role.key}
                                type="button"
                                role="menuitem"
                                onClick={() => handleRoleSelect(role.key)}
                                disabled={disabled}
                                className={`menu-item ${isCurrent ? "menu-item--current" : ""}`}
                            >
                                <role.icon className="text-lg" aria-hidden="true" />
                                <div className="flex-1">
                                    <div className="font-medium">{role.label}</div>
                                    <div className="meta-text">{role.desc}</div>
                                </div>
                                {isCurrent && <span className={`status-pill ${role.pill}`}>Current</span>}
                            </button>
                        );
                    })}

                    <div className="menu-divider" />
                    <button
                        type="button"
                        role="menuitem"
                        onClick={handleToggleBlock}
                        disabled={disabled || !canToggleBlock}
                        className="menu-item"
                    >
                        <span className="text-lg" aria-hidden="true">
                            {isBlocked ? "✓" : "!"}
                        </span>
                        <div className="flex-1">
                            <div className={`font-medium ${isBlocked ? "trend--up" : "trend--down"}`}>
                                {isBlocked ? "Unblock User" : "Block User"}
                            </div>
                            <div className="meta-text">
                                {canToggleBlock
                                    ? isBlocked
                                        ? "Allow login and account access"
                                        : "Prevent user from logging in"
                                    : "You cannot block your own account"}
                            </div>
                        </div>
                        <span className={`status-pill ${isBlocked ? "status-pill--danger" : "status-pill--success"}`}>
                            {isBlocked ? "Blocked" : "Active"}
                        </span>
                    </button>
                </div>
            )}
        </div>
    );
}
