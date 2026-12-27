import { FaMapMarkerAlt, FaEdit, FaEnvelope, FaPhone } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Button from "../../../../shared/ui/Button";

export default function ProfileHeader({ user }) {
    const navigate = useNavigate();
    if (!user) return null;

    const handleNav = () => navigate("/EditUser");

  
    const avatarSrc = user.has_avatar
        ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${user.user_id}/avatar`
        : user.avatar
        ? (user.avatar.startsWith('data:') ? user.avatar : `data:image/jpeg;base64,${user.avatar}`)
        : "/default-avatar.png";

    return (
        <div className="bg-raised rounded-2xl p-6 shadow-xl font-ui">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
      
                <div className="relative">
                    <img
                        src={avatarSrc}
                        alt={`${user.name || "User"} avatar`}
                        className="w-24 h-24 rounded-full border-4 border-status-info-border object-cover"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/default-avatar.png";
                        }}
                    />
                </div>

           
                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-semibold text-primary">
                        {user.name || "Unknown User"}
                    </h2>

                    {user.role && (
                        <p className="text-secondary text-sm capitalize mt-1">
                            {user.role}
                        </p>
                    )}

                    {user.address && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-muted justify-center md:justify-start">
                            <FaMapMarkerAlt /> {user.address}
                        </div>
                    )}
                </div>

                <Button
                    variant="primary"
                    onClick={handleNav}
                    className="mt-4 md:mt-0"
                >
                    <FaEdit className="mr-2" /> Edit Profile
                </Button>
            </div>

           
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-sm text-secondary">
                {user.email && (
                    <div className="flex items-center gap-2">
                        <FaEnvelope /> {user.email}
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <FaPhone /> {user.contact_number || "N/A"}
                </div>
            </div>

            {user.bio && (
                <p className="mt-4 text-secondary text-sm italic text-center md:text-left">
                    "{user.bio}"
                </p>
            )}
        </div>
    );
}
