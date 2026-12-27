import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import { useCallback, useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import ComplaintMarker from "./ComplaintMarker";

const containerStyle = {
    width: "100%",
    height: "calc(100vh - 64px)",
};

const center = { lat: 26.7, lng: 87.3 };

// Calculate distance between two coordinates in kilometers
const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

export default function MapContainer({
    complaints,
    focusId,
    onMapReady,
    onComplaintClick,
}) {
    const [activeId, setActiveId] = useState(null);
    const [map, setMap] = useState(null);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [nearbyComplaints, setNearbyComplaints] = useState([]);

    const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;


    const { isLoaded, loadError } = useJsApiLoader({
        id: "google-map-script",
        googleMapsApiKey: googleMapsApiKey,
    });

    const onLoad = useCallback(
        (map) => {
            console.log("Map loaded successfully");
            setMap(map);
            if (onMapReady) onMapReady();
        },
        [onMapReady],
    );

    const onUnmount = useCallback(() => {
        console.log("Map unmounted");
        setMap(null);
    }, []);

    useEffect(() => {
        if (focusId && map) {
            console.log(
                "MapContainer: Attempting to focus on complaint:",
                focusId,
            );

            const complaintToFocus = complaints.find((c) => c.id === focusId);

            if (complaintToFocus) {
                const position = {
                    lat: complaintToFocus.lat,
                    lng: complaintToFocus.lng,
                };

                map.panTo(position);
                map.setZoom(15);

                setActiveId(focusId);

                console.log("MapContainer: Panned to position:", position);
            }
        } else if (!focusId && map) {
            map.setZoom(12);
            map.panTo(center);
        }
    }, [focusId, map, complaints]);

    useEffect(() => {
        setActiveId(focusId || null);
    }, [focusId]);

    const handleMarkerClick = useCallback(
        (complaintId) => {
            setActiveId(complaintId);
            
            // Find the selected complaint
            const selected = complaints.find((c) => c.id === complaintId);
            if (!selected) return;
            
            setSelectedComplaint(selected);
            
            // Find nearby complaints within 2km radius
            const nearby = complaints
                .filter((c) => c.id !== complaintId)
                .map((c) => ({
                    ...c,
                    distance: calculateDistance(
                        selected.lat,
                        selected.lng,
                        c.lat,
                        c.lng
                    ),
                }))
                .filter((c) => c.distance <= 2) // 2km radius
                .sort((a, b) => a.distance - b.distance);
            
            setNearbyComplaints(nearby);
            
            if (onComplaintClick) {
                onComplaintClick(complaintId);
            }
        },
        [complaints, onComplaintClick],
    );

    if (loadError) {
        return (
            <div className="map-container-box flex items-center justify-center bg-app">
                <div className="alert-danger p-6 text-center">
                    <p className="text-lg font-semibold mb-2">
                        Error loading Google Maps
                    </p>
                    <p className="text-sm">
                        Please check your API key configuration
                    </p>
                </div>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className="map-container-box flex items-center justify-center bg-app">
                <div className="text-primary text-center">
                    <div className="spinner mx-auto mb-2"></div>
                    <p>Loading Google Maps...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="map-container-box">
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={12}
                onLoad={onLoad}
                onUnmount={onUnmount}
                options={{
                    disableDefaultUI: true,
                    zoomControl: true,
                }}
            >
                {complaints.map((c) => (
                    <ComplaintMarker
                        key={c.id}
                        complaint={c}
                        activeId={activeId}
                        setActiveId={handleMarkerClick}
                    />
                ))}
            </GoogleMap>

            {/* Nearby Complaints Sidebar */}
            {selectedComplaint && nearbyComplaints.length > 0 && (
                <div className="map-drawer">
                    {/* Header */}
                    <div className="p-4 flex justify-between items-center border-b border-border bg-recessed">
                        <div>
                            <h3 className="text-primary font-bold">Nearby Issues</h3>
                            <p className="meta-text">
                                {nearbyComplaints.length} within 2km
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setSelectedComplaint(null);
                                setNearbyComplaints([]);
                                setActiveId(null);
                            }}
                            className="icon-button"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    {/* Selected Complaint Details */}
                    <div className="border-b border-border p-4">
                        <div className="inset-box p-3">
                            <h4 className="text-link font-semibold text-sm mb-2">
                                Current Selection
                            </h4>
                            <p className="text-primary font-medium text-sm mb-1">
                                {selectedComplaint.title}
                            </p>
                            <p className="text-secondary text-xs">
                                {selectedComplaint.category}
                            </p>
                        </div>
                    </div>

                    {/* Nearby Complaints List */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-4 space-y-3">
                            {nearbyComplaints.map((complaint) => (
                                <button
                                    key={complaint.id}
                                    onClick={() => handleMarkerClick(complaint.id)}
                                    className="w-full text-left bg-control hover:bg-control-hover border border-border hover:border-border-hover rounded-lg p-3 transition group cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h5 className="text-primary font-semibold text-sm group-hover:text-link transition flex-1 line-clamp-2">
                                            {complaint.title}
                                        </h5>
                                        <span className="status-pill status-pill--info ml-2 shrink-0">
                                            {complaint.distance.toFixed(2)}km
                                        </span>
                                    </div>
                                    <p className="text-secondary text-xs mb-2">
                                        {complaint.category}
                                    </p>
                                    <p className="meta-text line-clamp-2">
                                        {complaint.description}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
