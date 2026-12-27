import { useEffect, useId, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../app/store/AuthSlice";

const Sidebar = ({
    menuItems = [],
    headerText = "Navigation",
    onMenuClick,
    className = "",
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const [isOpen, setIsOpen] = useState(false);
    const toggleRef = useRef(null);
    const drawerRef = useRef(null);
    const drawerId = useId();
    const firstFrameRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        firstFrameRef.current = requestAnimationFrame(() => {
            drawerRef.current
                ?.querySelector("button[aria-label='Close navigation'], a[href]")
                ?.focus();
        });

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
                requestAnimationFrame(() => toggleRef.current?.focus());
            }
        };

        const handleKeyDown = (event) => {
            if (event.key !== "Tab") return;

            const focusable = Array.from(
                drawerRef.current?.querySelectorAll(
                    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
                ) || [],
            ).filter((element) => element.offsetParent !== null);

            if (focusable.length === 0) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        const desktopMedia = window.matchMedia("(min-width: 1024px)");
        const handleDesktopChange = (event) => {
            if (event.matches) {
                setIsOpen(false);
            }
        };
        desktopMedia.addEventListener("change", handleDesktopChange);

        document.addEventListener("keydown", handleEscape);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.removeEventListener("keydown", handleKeyDown);
            desktopMedia.removeEventListener("change", handleDesktopChange);
            document.body.style.overflow = previousOverflow;
            if (firstFrameRef.current) {
                cancelAnimationFrame(firstFrameRef.current);
            }
        };
    }, [isOpen]);

    const closeDrawer = (restoreFocus = true) => {
        setIsOpen(false);
        if (restoreFocus) {
            requestAnimationFrame(() => toggleRef.current?.focus());
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    return (
        <>
            <button
                ref={toggleRef}
                type="button"
                aria-label="Open navigation"
                aria-expanded={isOpen}
                aria-controls={drawerId}
                onClick={() => setIsOpen(true)}
                className="fixed left-4 top-4 z-50 min-h-11 min-w-11 lg:hidden rounded-lg border border-line-strong bg-ink text-paper shadow-lg flex items-center justify-center"
            >
                <span aria-hidden="true" className="text-lg">Menu</span>
            </button>

            {isOpen && (
                <button
                    type="button"
                    aria-label="Close navigation backdrop"
                    onClick={() => closeDrawer()}
                    tabIndex={-1}
                    className="fixed inset-0 z-40 bg-ink/80 backdrop-blur-sm lg:hidden"
                />
            )}

            <aside
                ref={drawerRef}
                id={drawerId}
                aria-label={headerText}
                role={isOpen ? "dialog" : undefined}
                aria-modal={isOpen ? "true" : undefined}
                className={`fixed inset-y-0 left-0 z-50 w-64 p-4 md:p-6 flex flex-col gap-4 bg-ink border-r border-line-strong text-paper shadow-2xl transition-transform duration-150 motion-reduce:transition-none pointer-events-none lg:pointer-events-auto lg:sticky lg:top-0 lg:h-[100dvh] lg:min-h-screen lg:w-64 lg:translate-x-0 lg:shadow-none ${
                    isOpen ? "translate-x-0 pointer-events-auto" : "-translate-x-full"
                } ${className}`}
            >
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-xl md:text-2xl text-paper font-semibold">
                        {headerText}
                    </h2>
                    <button
                        type="button"
                        aria-label="Close navigation"
                        onClick={() => closeDrawer()}
                        className="lg:hidden min-h-11 min-w-11 rounded-lg text-paper-soft hover:text-paper hover:bg-paper/10"
                    >
                        Close
                    </button>
                </div>

                <nav aria-label={`${headerText} navigation`} className="flex flex-col gap-2">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.id}
                                to={item.path}
                                aria-current={isActive ? "page" : undefined}
                                onClick={() => {
                                    onMenuClick?.(item.name);
                                    closeDrawer(false);
                                }}
                                className={`min-h-11 px-4 py-2 rounded-lg font-ui transition-colors duration-150 flex items-center ${
                                    isActive
                                        ? "bg-rust text-paper"
                                        : "text-paper-soft hover:bg-paper/10"
                                }`}
                            >
                                <span className="mr-2" aria-hidden="true">
                                    <item.icon className="text-xl" />
                                </span>
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-auto min-h-11 px-4 py-2 font-ui font-semibold bg-danger text-paper rounded-lg hover:bg-danger-hover"
                >
                    Logout
                </button>
            </aside>
        </>
    );
};

export default Sidebar;
