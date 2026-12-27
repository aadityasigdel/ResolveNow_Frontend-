import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import Navbar from "../../../widgets/navigation/Navbar";
import useFetchData from "../../../hooks/FetchData.js";

import ProfileHeader from "../ui/Profile/ProfileHeader";
import UserComplaints from "../ui/Profile/UserComplaints";

export default function Profile() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (!token || !userId) return;

        fetchData(
            `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}`,
            token,
        );
    }, [fetchData, userId, token]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (loading)
        return (
            <div className="app-shell">
                <Navbar />
                <div className="flex items-center justify-center py-24">
                    <div className="spinner" />
                </div>
            </div>
        );
    if (responseError)
        return (
            <div className="app-shell">
                <Navbar />
                <div className="page-container">
                    <div className="alert-danger">
                        Unable to load profile. Please try again.
                    </div>
                </div>
            </div>
        );
    if (!result?.data)
        return (
            <div className="app-shell">
                <Navbar />
                <div className="empty-state">No profile data</div>
            </div>
        );

    const user = result.data;

    return (
        <div className="app-shell">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="page-container px-6 py-10 space-y-8">
                <ProfileHeader user={user} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="panel panel-body">
                        <h3 className="section-title mb-4 flex items-center gap-2">
                            About Me
                        </h3>
                        <p className="text-secondary leading-relaxed italic">
                            {user.bio ||
                                "No bio provided yet. Add one to let people know more about you!"}
                        </p>
                    </div>

                    <div className="panel panel-body">
                        <h3 className="section-title mb-4">
                            Account Information
                        </h3>
                        <div className="space-y-4 text-sm">
                            <div className="kv-row divider-b pb-2">
                                <span className="kv-label">
                                    Account Type
                                </span>
                                <span className="capitalize text-primary">
                                    {user.role}
                                </span>
                            </div>
                            <div className="kv-row divider-b pb-2">
                                <span className="kv-label">Join Date</span>
                                <span className="text-primary">
                                    {user.created_at
                                        ? new Date(
                                              user.created_at,
                                          ).toLocaleDateString("en-US", {
                                              year: "numeric",
                                              month: "long",
                                              day: "numeric",
                                          })
                                        : "N/A"}
                                </span>
                            </div>
                            <div className="kv-row divider-b pb-2">
                                <span className="kv-label">
                                    Primary Email
                                </span>
                                <span className="text-primary">{user.email}</span>
                            </div>
                            <div className="kv-row">
                                <span className="kv-label">
                                    Contact Number
                                </span>
                                <span className="text-primary">
                                    {user.contact_number || "Not provided"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <UserComplaints userId={userId} />
            </div>
        </div>
    );
}
