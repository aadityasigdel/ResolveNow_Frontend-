import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    FiAlertCircle,
    FiFilter,
    FiMapPin,
    FiSearch,
    FiX,
} from "react-icons/fi";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData.js";
import Navbar from "../../../widgets/navigation/Navbar";
import MapContainer from "../ui/Map/MapContainer";

export default function MapPage() {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [focusedId, setFocusedId] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [showResultsList, setShowResultsList] = useState(false);

    const prevSearchRef = useRef(search);
    const prevCategoryRef = useRef(category);
    const searchInputRef = useRef(null);
    const mapKeyRef = useRef(Date.now());

    useEffect(() => {
        if (token) {
            fetchData(
                import.meta.env.VITE_API_BASE_URL + "/api/complaint/all",
                token,
            );
        }
    }, [fetchData, token]);

    const complaints = useMemo(() => {
        if (!Array.isArray(result?.data)) return [];

        return result.data
            .filter((c) => c.latitude && c.longitude)
            .map((c) => ({
                id: c.complaint_id,
                lat: Number(c.latitude),
                lng: Number(c.longitude),
                title: c.title,
                description: c.description,
                category: c.category || "Uncategorized",
                imageUrl: c.img_proof || null,
            }));
    }, [result]);

    const filteredComplaints = useMemo(() => {
        if (!complaints.length) return [];

        return complaints.filter((c) => {
            const matchesSearch =
                !search ||
                c.title.toLowerCase().includes(search.toLowerCase()) ||
                c.description?.toLowerCase().includes(search.toLowerCase());

            const matchesCategory = !category || c.category === category;

            return matchesSearch && matchesCategory;
        });
    }, [complaints, search, category]);

    useEffect(() => {
        prevSearchRef.current = search;
        prevCategoryRef.current = category;

        if ((search || category) && filteredComplaints.length > 0) {
            const timer = setTimeout(() => {
                setFocusedId(filteredComplaints[0].id);
            }, 500);

            return () => clearTimeout(timer);
        } else if (!search && !category) {
            setFocusedId(null);
        }
    }, [search, category, filteredComplaints]);

    useEffect(() => {
        if (
            (search || category) &&
            filteredComplaints.length > 0 &&
            !focusedId
        ) {
            setFocusedId(filteredComplaints[0].id);
        }
    }, [category, focusedId, search, filteredComplaints]);

    const categories = useMemo(() => {
        return [...new Set(complaints.map((c) => c.category))];
    }, [complaints]);

    const categoryCounts = useMemo(() => {
        const counts = {};
        complaints.forEach((c) => {
            counts[c.category] = (counts[c.category] || 0) + 1;
        });
        return counts;
    }, [complaints]);

    const handleSearchChange = useCallback((e) => {
        setSearch(e.target.value);
    }, []);

    const handleCategoryChange = useCallback((e) => {
        setCategory(e.target.value);
        setShowFilters(false);
    }, []);

    const handleClearFilters = useCallback(() => {
        setSearch("");
        setCategory("");
        setFocusedId(null);
        searchInputRef.current?.focus();
    }, []);

    const handleRetryMap = useCallback(() => {
        mapKeyRef.current = Date.now();
        setShowResultsList((prev) => prev);
    }, []);

    const handleComplaintClick = useCallback((complaintId) => {
        setFocusedId(complaintId);
        setShowResultsList(false);
    }, []);

    const handleFocusPrev = useCallback(() => {
        const currentIndex = filteredComplaints.findIndex(
            (c) => c.id === focusedId,
        );
        if (currentIndex > 0) {
            setFocusedId(filteredComplaints[currentIndex - 1].id);
        }
    }, [filteredComplaints, focusedId]);

    const handleFocusNext = useCallback(() => {
        const currentIndex = filteredComplaints.findIndex(
            (c) => c.id === focusedId,
        );
        if (currentIndex < filteredComplaints.length - 1) {
            setFocusedId(filteredComplaints[currentIndex + 1].id);
        }
    }, [filteredComplaints, focusedId]);

    const toggleResultsList = useCallback(() => {
        setShowResultsList((prev) => !prev);
    }, []);

    const hasActiveFilters = search || category;

    return (
        <div className="app-shell">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>
            <div className="sticky-bar">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    <div className="flex items-center gap-2">
                        <div className="flex-1 relative">
                            <FiSearch className="search-field-icon" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Search complaints by title or description..."
                                value={search}
                                onChange={handleSearchChange}
                                className="search-field-input"
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch("")}
                                    className="icon-button absolute right-2 top-1/2 -translate-y-1/2"
                                >
                                    <FiX size={18} />
                                </button>
                            )}
                        </div>

                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="btn btn-secondary md:hidden"
                        >
                            <FiFilter size={20} />
                        </button>

                        <div className="hidden md:block relative min-w-[200px]">
                            <select
                                value={category}
                                onChange={handleCategoryChange}
                                className="form-control appearance-none cursor-pointer pr-9"
                            >
                                <option value="">
                                    All Categories ({complaints.length})
                                </option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat} ({categoryCounts[cat] || 0})
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                <svg
                                    className="w-4 h-4 text-muted"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </div>
                        </div>

                        {hasActiveFilters && (
                            <button
                                onClick={handleClearFilters}
                                className="btn bg-status-danger text-status-danger-text border border-status-danger-border hover:opacity-90"
                            >
                                Clear
                            </button>
                        )}

                        {!loading &&
                            !responseError &&
                            filteredComplaints.length > 0 && (
                                <button
                                    onClick={toggleResultsList}
                                    className="btn bg-status-info text-status-info-text border border-status-info-border hover:opacity-90"
                                >
                                    <FiMapPin
                                        className="inline mr-1"
                                        size={16}
                                    />
                                    {filteredComplaints.length} Results
                                </button>
                            )}
                    </div>
                    {showFilters && (
                        <div className="mt-3 md:hidden">
                            <select
                                value={category}
                                onChange={handleCategoryChange}
                                className="form-control"
                            >
                                <option value="">
                                    All Categories ({complaints.length})
                                </option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat} ({categoryCounts[cat] || 0})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {hasActiveFilters && !loading && (
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                            {search && (
                                <span className="status-pill status-pill--info">
                                    Search: "{search}"
                                </span>
                            )}
                            {category && (
                                <span className="status-pill status-pill--neutral">
                                    Category: {category}
                                </span>
                            )}
                            <span className="text-sm text-secondary ml-auto">
                                Found {filteredComplaints.length} of{" "}
                                {complaints.length} complaints
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div className="relative">
                {loading && (
                    <div className="map-overlay">
                        <div className="text-primary text-center">
                            <div className="spinner mx-auto mb-4"></div>
                            <p className="text-lg font-medium">
                                Loading complaints on map...
                            </p>
                            <p className="text-sm text-secondary mt-2">
                                Please wait
                            </p>
                        </div>
                    </div>
                )}

                {responseError && (
                    <div className="map-overlay">
                        <div className="alert-danger p-8 max-w-md text-center">
                            <FiAlertCircle className="w-12 h-12 text-status-danger-text mx-auto mb-4" />
                            <p className="text-status-danger-text text-lg font-semibold mb-2">
                                Error Loading Data
                            </p>
                            <p className="text-secondary mb-6">
                                {responseError}
                            </p>
                            <button
                                onClick={() =>
                                    fetchData(
                                        import.meta.env.VITE_API_BASE_URL +
                                            "/api/complaint/all",
                                        token,
                                    )
                                }
                                className="btn btn-danger px-6 py-3"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                )}

                <div className="map-viewport">
                    {!loading && !responseError && (
                        <MapContainer
                            key={mapKeyRef.current}
                            complaints={filteredComplaints}
                            focusId={focusedId}
                            onComplaintClick={handleComplaintClick}
                        />
                    )}
                </div>

                {!loading &&
                    !responseError &&
                    filteredComplaints.length > 0 &&
                    focusedId && (
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2">
                            <button
                                onClick={handleFocusPrev}
                                disabled={
                                    filteredComplaints.findIndex(
                                        (c) => c.id === focusedId,
                                    ) === 0
                                }
                                className="btn btn-secondary shadow-lg"
                            >
                                ← Previous
                            </button>
                            <button
                                onClick={handleFocusNext}
                                disabled={
                                    filteredComplaints.findIndex(
                                        (c) => c.id === focusedId,
                                    ) ===
                                    filteredComplaints.length - 1
                                }
                                className="btn btn-secondary shadow-lg"
                            >
                                Next →
                            </button>
                        </div>
                    )}

                {showResultsList &&
                    !loading &&
                    !responseError &&
                    filteredComplaints.length > 0 && (
                        <div className="map-drawer">
                            <div className="p-3 bg-recessed border-b border-border flex justify-between items-center">
                                <h3 className="text-primary font-semibold">
                                    Search Results ({filteredComplaints.length})
                                </h3>
                                <button
                                    onClick={toggleResultsList}
                                    className="icon-button"
                                >
                                    <FiX size={20} />
                                </button>
                            </div>
                            <div className="max-h-96 overflow-y-auto">
                                {filteredComplaints.map((complaint, index) => (
                                    <button
                                        key={complaint.id}
                                        onClick={() =>
                                            handleComplaintClick(complaint.id)
                                        }
                                        className={`w-full text-left p-3 border-b border-border-subtle hover:bg-control-hover transition-colors ${
                                            focusedId === complaint.id
                                                ? "bg-selection"
                                                : ""
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div
                                                className={`mt-1 ${
                                                    focusedId === complaint.id
                                                        ? "text-link"
                                                        : "text-muted"
                                                }`}
                                            >
                                                {index === 0 ? "★" : "•"}
                                            </div>
                                            <div className="flex-1">
                                                <p
                                                    className={`text-sm font-medium ${
                                                        focusedId ===
                                                        complaint.id
                                                            ? "text-link"
                                                            : "text-primary"
                                                    }`}
                                                >
                                                    {complaint.title}
                                                </p>
                                                <p className="text-xs text-secondary mt-1 line-clamp-2">
                                                    {complaint.description}
                                                </p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="status-pill status-pill--info">
                                                        {complaint.category}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                {!loading &&
                    !responseError &&
                    complaints.length > 0 &&
                    filteredComplaints.length === 0 &&
                    hasActiveFilters && (
                        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30">
                            <div className="alert-danger px-6 py-3">
                                <p>No complaints match your search criteria</p>
                            </div>
                        </div>
                    )}
            </div>

            {!loading && !responseError && complaints.length > 0 && (
                <div className="map-footer">
                    <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                            <span className="text-secondary">
                                <span className="text-primary font-semibold">
                                    {complaints.length}
                                </span>{" "}
                                Total Complaints
                            </span>
                            <span className="text-secondary">
                                <span className="text-primary font-semibold">
                                    {categories.length}
                                </span>{" "}
                                Categories
                            </span>
                        </div>
                        <button
                            onClick={handleRetryMap}
                            className="text-secondary hover:text-primary transition-colors cursor-pointer"
                        >
                            Refresh Map
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
