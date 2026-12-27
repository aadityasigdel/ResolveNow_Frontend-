import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
    FaBars,
    FaBell,
    FaChartLine,
    FaCog,
    FaHome,
    FaQuestionCircle,
    FaSignOutAlt,
    FaTimes,
    FaUserCircle,
    FaUsers,
} from "react-icons/fa";
import { FaMapLocationDot } from "react-icons/fa6";
import { TfiAnnouncement } from "react-icons/tfi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../app/store/AuthSlice";
import useFetchData from "../../hooks/FetchData";
import LogoImg from "/Image/Logo.png";

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { user, token } = useSelector((state) => state.auth);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const profileTriggerRef = useRef(null);
    const profileMenuRef = useRef(null);
    const mobileMenuRef = useRef(null);
    const mobileMenuToggleRef = useRef(null);
    const profileMenuId = useId();
    const mobileMenuId = useId();
    const { fetchData: fetchNotifications, result: notificationResult } = useFetchData();
    const { fetchData: fetchPendingFriends, result: pendingFriendsResult } = useFetchData();

    useEffect(() => {
        if (!token) return;

        fetchNotifications(
            `${import.meta.env.VITE_API_BASE_URL}/api/notification/list?page=1&limit=50`,
            token,
        );
        fetchPendingFriends(
            `${import.meta.env.VITE_API_BASE_URL}/api/friend/pending`,
            token,
        );
    }, [fetchNotifications, fetchPendingFriends, token]);

    useEffect(() => {
        if (!dropdownOpen) return undefined;

        const handlePointerOutside = (event) => {
            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target) &&
                !profileTriggerRef.current?.contains(event.target)
            ) {
                setDropdownOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setDropdownOpen(false);
                requestAnimationFrame(() => profileTriggerRef.current?.focus());
            }
        };

        requestAnimationFrame(() => {
            profileMenuRef.current
                ?.querySelector("a[href], button:not([disabled])")
                ?.focus();
        });

        document.addEventListener("mousedown", handlePointerOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handlePointerOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [dropdownOpen]);

    useEffect(() => {
        if (!mobileMenuOpen) return undefined;

        const handlePointerOutside = (event) => {
            if (
                mobileMenuRef.current &&
                !mobileMenuRef.current.contains(event.target) &&
                !mobileMenuToggleRef.current?.contains(event.target)
            ) {
                setMobileMenuOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
                requestAnimationFrame(() => mobileMenuToggleRef.current?.focus());
            }
        };

        requestAnimationFrame(() => {
            mobileMenuRef.current
                ?.querySelector("a[href], button:not([disabled])")
                ?.focus();
        });

        document.addEventListener("keydown", handleEscape);
        document.addEventListener("mousedown", handlePointerOutside);

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.removeEventListener("mousedown", handlePointerOutside);
        };
    }, [mobileMenuOpen]);

    const unreadNotificationsCount = useMemo(() => {
        const notificationItems = Array.isArray(notificationResult?.data)
            ? notificationResult.data
            : Array.isArray(notificationResult)
              ? notificationResult
              : [];

        return notificationItems.filter((item) => !item?.is_read).length;
    }, [notificationResult]);

    const pendingFriendRequestsCount = useMemo(() => {
        const pendingItems = Array.isArray(pendingFriendsResult?.data)
            ? pendingFriendsResult.data
            : Array.isArray(pendingFriendsResult)
              ? pendingFriendsResult
              : [];

        return pendingItems.length;
    }, [pendingFriendsResult]);

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const closeMobileMenu = (restoreFocus = false) => {
        setMobileMenuOpen(false);
        if (restoreFocus) {
            requestAnimationFrame(() => mobileMenuToggleRef.current?.focus());
        }
    };


    const navLinks = [
        { name: "Home", path: "/Home", icon: <FaHome /> },
        { name: "Trending", path: "/Trending", icon: <FaChartLine /> },
        {
            name: "Friends",
            path: "/Friend",
            icon: <FaUsers />,
            badgeCount: pendingFriendRequestsCount,
        },
        { name: "Map", path: "/map", icon: <FaMapLocationDot /> },
        {
            name: "Notifications",
            path: "/notification",
            icon: <FaBell />,
            badgeCount: unreadNotificationsCount,
        },
        {
            name: "Announcements",
            path: "/Announcement",
            icon: <TfiAnnouncement />,
        },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="app-navbar">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <Link to="/Home" className="flex items-center gap-2 group">
                    <img
                        src={LogoImg}
                        alt="ResolveNow"
                        className="w-10 h-10 transition-transform rounded-full group-hover:scale-110"
                    />
                    <span className="font-display text-xl font-semibold text-paper">
                        ResolveNow
                    </span>
                </Link>

                <div className="hidden lg:flex items-center gap-1">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`app-navbar-link ${
                                isActive(link.path)
                                    ? "app-navbar-link--active"
                                    : "app-navbar-link--inactive"
                            }`}
                        >
                            <span className="relative inline-flex items-center">
                                {link.icon}
                                {link.badgeCount > 0 && (
                                    <span className="absolute -top-2 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-paper text-[10px] font-semibold flex items-center justify-center leading-none border border-ink">
                                        {link.badgeCount > 9 ? "9+" : link.badgeCount}
                                    </span>
                                )}
                            </span>
                            {link.name}
                        </Link>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative" ref={profileMenuRef}>
                        <button
                            ref={profileTriggerRef}
                            type="button"
                            aria-label="Open profile menu"
                            aria-expanded={dropdownOpen}
                            aria-controls={profileMenuId}
                            onClick={() => {
                                setMobileMenuOpen(false);
                                setDropdownOpen((open) => !open);
                            }}
                            className="flex items-center gap-2 p-1 rounded-full hover:bg-paper/5 transition-colors"
                        >
                            <div className="w-8 h-8 rounded-full bg-rust flex items-center justify-center border border-paper/20 overflow-hidden">
                                {user?.avatar ? (
                                    <img
                                        src={
                                            user.avatar.startsWith("data:")
                                                ? user.avatar
                                                : `data:image/png;base64,${user.avatar}`
                                        }
                                        alt={user.name || "User"}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.src =
                                                "/default-avatar.png";
                                        }}
                                    />
                                ) : (
                                    <img
                                        src="/default-avatar.png"
                                        alt="Default Avatar"
                                        className="w-full h-full object-cover"
                                    />
                                )}
                            </div>
                            <span className="hidden sm:block text-sm font-medium text-paper-soft">
                                {user?.name || "User"}
                            </span>
                        </button>

                        {dropdownOpen && (
                            <>
                                <div
                                    id={profileMenuId}
                                    role="group"
                                    aria-label="Profile actions"
                                    className="dropdown-panel absolute right-0 mt-2 w-48 py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-200"
                                >
                                    <Link
                                        to="/Profile"
                                        className="dropdown-item text-paper-soft hover:text-paper"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <FaUserCircle className="text-paper-soft" />
                                        Profile
                                    </Link>
                                    <Link
                                        to="/settings"
                                        className="dropdown-item text-paper-soft hover:text-paper"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <FaCog className="text-paper-soft" />
                                        Settings
                                    </Link>
                                    <Link
                                        to="/support"
                                        className="dropdown-item text-paper-soft hover:text-paper"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <FaQuestionCircle className="text-paper-soft" />
                                        Support
                                    </Link>
                                    <div className="h-px bg-paper/10 my-1" />
                                    <button
                                        onClick={handleLogout}
                                        className="dropdown-item text-danger"
                                    >
                                        <FaSignOutAlt />
                                        Logout
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                    <button
                        ref={mobileMenuToggleRef}
                        type="button"
                        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={mobileMenuOpen}
                        aria-controls={mobileMenuId}
                        onClick={() => {
                            setDropdownOpen(false);
                            setMobileMenuOpen((open) => !open);
                        }}
                        className="lg:hidden p-2 text-paper-soft hover:text-paper"
                    >
                        {mobileMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <div
                    ref={mobileMenuRef}
                    id={mobileMenuId}
                    className="lg:hidden mt-4 pb-4 space-y-1 border-t border-paper/10 animate-in slide-in-from-top-4 duration-200"
                >
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`app-navbar-link text-base px-4 py-3 rounded-xl ${
                                isActive(link.path)
                                    ? "app-navbar-link--active"
                                    : "app-navbar-link--inactive"
                            }`}
                            onClick={() => closeMobileMenu(false)}
                        >
                            <span className="relative inline-flex items-center">
                                {link.icon}
                                {link.badgeCount > 0 && (
                                    <span className="absolute -top-2 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-paper text-[10px] font-semibold flex items-center justify-center leading-none border border-ink">
                                        {link.badgeCount > 9 ? "9+" : link.badgeCount}
                                    </span>
                                )}
                            </span>
                            {link.name}
                        </Link>
                    ))}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
