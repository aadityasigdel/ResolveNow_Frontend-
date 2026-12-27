import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import AdminProtection from "./AdminProtection";
import AuthRoutes from "./AuthRoutes";
import OrganizationProtection from "./OrganizationProtection";

const AdminDashboard = lazy(
    () => import("../../features/admin/pages/AdminDash"),
);
const AdminSettings = lazy(
    () => import("../../features/admin/pages/AdminSettings"),
);
const Analytics = lazy(() => import("../../features/admin/pages/Analytics"));
const ComplaintDetails = lazy(
    () => import("../../features/admin/pages/ComplaintDetails"),
);
const ComplaintManagement = lazy(
    () => import("../../features/admin/pages/ComplaintManagement"),
);
const EditComplaint = lazy(
    () => import("../../features/admin/pages/EditComplaints"),
);
const EditUserAdmin = lazy(() => import("../../features/admin/pages/EditUser"));
const UserDetails = lazy(
    () => import("../../features/admin/pages/UserDetails"),
);
const UserManagement = lazy(
    () => import("../../features/admin/pages/UserManagement"),
);
const AdminLogs = lazy(() => import("../../features/admin/pages/AdminLogs"));
const ComplaintModeration = lazy(
    () => import("../../features/admin/pages/ComplaintModeration"),
);
const OrganizationVerification = lazy(() => import("../../features/admin/pages/OrganizationVerification"));

const Chat = lazy(() => import("../../features/chat/pages/Chat"));
const ComplaintSubmit = lazy(
    () => import("../../features/complaints/pages/ComplaintSubmit"),
);
const EditUser = lazy(() => import("../../features/user/pages/EditUser"));
const Friends = lazy(() => import("../../features/chat/pages/Friend"));
const HomePage = lazy(() => import("../../features/complaints/pages/HomePage"));
const Map = lazy(() => import("../../features/complaints/pages/Map"));
const Notification = lazy(
    () => import("../../features/user/pages/Notification"),
);
const Profile = lazy(() => import("../../features/user/pages/Profile"));
const Settings = lazy(() => import("../../features/user/pages/Settings"));
const Trending = lazy(() => import("../../features/complaints/pages/Trending"));
const Announcement = lazy(
    () => import("../../features/user/pages/Announcement"),
);
const ViewProfile = lazy(() => import("../../features/user/pages/ViewProfile"));
const Support = lazy(() => import("../../features/user/pages/Support"));

const OrganizationDashboard = lazy(
    () => import("../../features/organization/pages/OrganizationDashboard"),
);
const OrgChat = lazy(() => import("../../features/organization/pages/OrgChat"));
const OrgComplaintManagement = lazy(
    () => import("../../features/organization/pages/OrgComplaintManagement"),
);
const OrgProfile = lazy(
    () => import("../../features/organization/pages/OrgProfile"),
);
const OrgComplaintDetails = lazy(
    () => import("../../features/organization/pages/OrgComplaintDetails"),
);

const Forgotpassword = lazy(
    () => import("../../features/auth/pages/Forgotpassword"),
);
const LandingPage = lazy(
    () => import("../../features/landing/pages/LandingPage"),
);
const LoginPage = lazy(() => import("../../features/auth/pages/Login"));
const RegisterPage = lazy(() => import("../../features/auth/pages/Register"));
const ResetPasswordPage = lazy(
    () => import("../../features/auth/pages/ResetPasswordPage"),
);
const TermsOfService = lazy(
    () => import("../../features/landing/pages/TermsOfService"),
);
const PrivacyNotice = lazy(
    () => import("../../features/landing/pages/PrivacyNotice"),
);
const NotFound = lazy(() => import("../../features/landing/pages/NotFound"));

const PageSuspenseFallback = () => (
    <div className="app-shell flex items-center justify-center">
        <div className="spinner h-12 w-12"></div>
    </div>
);

export default function RouteSetup() {
    return (
        <Suspense fallback={<PageSuspenseFallback />}>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/" element={<LandingPage />} />
                <Route path="/forgotpassword" element={<Forgotpassword />} />
                <Route path="/resetpassword" element={<ResetPasswordPage />} />
                <Route path="/termsservice" element={<TermsOfService />} />
                <Route path="/privacypolicy" element={<PrivacyNotice />} />
                <Route path="/support" element={<Support />} />

                <Route element={<AuthRoutes />}>
                    <Route path="/notification" element={<Notification />} />
                    <Route path="/Home" element={<HomePage />} />
                    <Route path="/Trending" element={<Trending />} />
                    <Route path="/map" element={<Map />} />
                    <Route path="/Profile" element={<Profile />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/Submit" element={<ComplaintSubmit />} />
                    <Route path="/Friend" element={<Friends />} />
                    <Route path="/EditUser" element={<EditUser />} />
                    <Route path="/chat" element={<Chat />} />
                    <Route path="/Announcement" element={<Announcement />} />
                    <Route path="/user/:userId" element={<ViewProfile />} />
                </Route>

                <Route element={<AdminProtection />}>
                    <Route
                        path="/admin/dashboard"
                        element={<AdminDashboard />}
                    />
                    <Route path="/admin/setting" element={<AdminSettings />} />
                    <Route path="/admin/user" element={<UserManagement />} />
                    <Route
                        path="/admin/user/:userId"
                        element={<UserDetails />}
                    />
                    <Route path="/admin/analytics" element={<Analytics />} />
                    <Route
                        path="/admin/:role/user/edit/:userId"
                        element={<EditUserAdmin />}
                    />
                    <Route
                        path="/admin/complaint"
                        element={<ComplaintManagement />}
                    />
                    <Route
                        path="/admin/complaint/:complaintId"
                        element={<ComplaintDetails />}
                    />
                    <Route path="/admin/logs" element={<AdminLogs />} />
                    <Route
                        path="/admin/flags"
                        element={<ComplaintModeration />}
                    />
                    <Route path="/admin/organizations/verification" element={<OrganizationVerification />} />
                    <Route
                        path="/admin/complaints/edit/:complaintId"
                        element={<EditComplaint />}
                    />
                </Route>

                <Route element={<OrganizationProtection />}>
                    <Route
                        path="/org/dashboard"
                        element={<OrganizationDashboard />}
                    />
                    <Route
                        path="/org/complaint"
                        element={<OrgComplaintManagement />}
                    />
                    <Route
                        path="/org/complaint/:complaintId"
                        element={<OrgComplaintDetails />}
                    />
                    <Route path="/org/profile" element={<OrgProfile />} />
                    <Route path="/org/chat/" element={<OrgChat />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
}
