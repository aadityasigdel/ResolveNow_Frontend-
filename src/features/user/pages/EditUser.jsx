import { UserCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginSuccess } from "../../../app/store/AuthSlice";
import useFetchData from "../../../hooks/FetchData.js";
import usePutData from "../../../hooks/PutData.js";
import BackButton from "../../../shared/ui/BackButton";
import AvatarUpload from "../ui/EditUser/AvatarUpload";
import GeneralInfoForm from "../ui/EditUser/GeneralInfoForm";

export default function EditUser() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const {
        putData,
        loading,
        responseError,
        result: updateResult,
    } = usePutData();

    const { fetchData, result: userData } = useFetchData();

    const [formData, setFormData] = useState({
        name: "",
        contactNumber: "",
        address: "",
        avatar: null,
        bio: "",
        orgType: "",
        orgDescription: "",
    });

    const [avatarPreview, setAvatarPreview] = useState("");

    useEffect(() => {
        if (!token || !userId) return;
        fetchData(
            `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}`,
            token,
        );
    }, [fetchData, userId, token]);

    useEffect(() => {
        if (userData?.data) {
            const data = userData.data;

            setFormData({
                name: data.name || "",
                contactNumber: data.contact_number || "",
                address: data.address || "",
                avatar: null,
                bio: data.bio || "",
                orgType: data.org_type || "",
                orgDescription: data.org_description || "",
            });

            if (data.avatar) {
                setAvatarPreview(
                    data.avatar.startsWith("data:")
                        ? data.avatar
                        : `data:image/jpeg;base64,${data.avatar}`,
                );
            }
        }
    }, [userData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setFormData((prev) => ({
            ...prev,
            avatar: file,
        }));

        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const clearAvatar = () => {
        setFormData((prev) => ({
            ...prev,
            avatar: null,
        }));
        setAvatarPreview("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) return;

        const form = new FormData();
        form.append("name", formData.name);
        form.append("contactNumber", formData.contactNumber);
        form.append("address", formData.address);
        form.append("bio", formData.bio);
        form.append("orgType", formData.orgType);
        form.append("orgDescription", formData.orgDescription);

        if (formData.avatar instanceof File) {
            form.append("avatar", formData.avatar);
        }

        await putData(
            import.meta.env.VITE_API_BASE_URL + "/api/user/edit",
            form,
            token,
        );
    };

    useEffect(() => {
        if (updateResult?.user) {
            dispatch(loginSuccess({ token, user: updateResult.user }));
            navigate(-1);
        } else if (responseError) {
            toast.error(responseError);
        }
    }, [updateResult, responseError, dispatch, navigate, token]);

    return (
        <div className="app-shell">
            <div className="page-container--narrow">
                <BackButton className="mb-4" />

                <div className="panel">
                    <div className="px-8 pt-8 pb-6 bg-recessed border-b border-border">
                        <div className="flex items-center gap-4">
                            <div className="icon-badge w-14 h-14 rounded-2xl">
                                <UserCircle className="h-8 w-8" />
                            </div>
                            <div>
                                <h2 className="page-title text-2xl">
                                    Edit Profile
                                </h2>
                                <p className="text-secondary text-sm mt-1">
                                    Update your personal information
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8">
                        {responseError && (
                            <div className="form-error mb-4">
                                {responseError}
                            </div>
                        )}

                        <AvatarUpload
                            avatarPreview={avatarPreview}
                            onFileChange={handleFileChange}
                            onClearAvatar={clearAvatar}
                        />

                        <GeneralInfoForm
                            formData={formData}
                            handleChange={handleChange}
                            handleSubmit={handleSubmit}
                            loading={loading}
                            userRole={users?.role}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
