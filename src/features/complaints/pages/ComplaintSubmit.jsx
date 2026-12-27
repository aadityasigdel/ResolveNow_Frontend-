import { useNavigate } from "react-router-dom";
import Navbar from "../../../widgets/navigation/Navbar";
import ComplaintSubmitModal from "../ui/ComplaintSubmitModal";

export default function ComplaintSubmit() {
    const navigate = useNavigate();

    return (
        <div className="app-shell">
            <Navbar />
            <ComplaintSubmitModal
                isOpen={true}
                onClose={() => navigate("/Home")}
                onSuccess={() => navigate("/Home")}
            />
        </div>
    );
}
