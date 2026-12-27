import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
    loginFailure,
    loginStart,
    loginSuccess,
} from "../../../../app/store/AuthSlice";
import useDynamicFetchData from "../../../../hooks/DynamicFetchData.js";
import usePostData from "../../../../hooks/PostData.js";
import Button from "../../../../shared/ui/Button";
import Checkbox from "../../../../shared/ui/Checkbox";
import Divider from "../../../../shared/ui/Divider";
import InputField from "../../../../shared/ui/InputField";
import AuthHeader from "./AuthHeader";
import SocialLogin from "./SocialLogin";

const LoginForm = () => {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        rememberMe: false,
    });

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { postData, loading, responseError, result } = usePostData();
    const { postData: resendVerification, loading: resendLoading, responseError: resendError, result: resendResult } = usePostData();
    const { fetchData: verifyEmail, result: verifyResult, responseError: verifyError } = useDynamicFetchData();
    
    const { isAuthenticated, user, error } = useSelector((state) => state.auth);
    const [isUnverified, setIsUnverified] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const verified = queryParams.get("verified");
        const token = queryParams.get("token");

        if (verified === "true" && token) {
            verifyEmail({
                url: `${import.meta.env.VITE_API_BASE_URL}/auth/verify-email/${token}`,
            });
        }
    }, [location, navigate, verifyEmail]);

    useEffect(() => {
        if (verifyResult?.success) {
            toast.success(
                "Email verified successfully! You can now log in.",
            );
            navigate("/login", { replace: true });
        } else if (verifyError) {
            toast.error(
                verifyError || "Verification failed or link expired.",
            );
        }
    }, [verifyResult, verifyError, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        dispatch(loginStart());
        await postData(
            import.meta.env.VITE_API_BASE_URL + "/auth/login",
            formData,
        );
    };

    useEffect(() => {
        if (result?.success && result.token) {
            setIsUnverified(false);
            dispatch(
                loginSuccess({
                    token: result.token,
                    refreshToken: result.refreshToken,
                    user: result.user,
                    rememberMe: formData.rememberMe,
                }),
            );
        } else if (responseError) {
            if (responseError.includes("verify your email")) {
                setIsUnverified(true);
            } else {
                setIsUnverified(false);
                dispatch(loginFailure(responseError));
            }
        }
    }, [result, responseError, dispatch, formData.rememberMe]);

    const handleResendVerification = async () => {
        if (!formData.email) {
            toast.error("Please enter your email address first.");
            return;
        }
        
        await resendVerification(
            import.meta.env.VITE_API_BASE_URL + "/auth/resend-verification",
            { email: formData.email }
        );
    };

    useEffect(() => {
        if (resendResult?.success) {
            toast.success("Verification email sent! Please check your inbox.");
        } else if (resendError) {
            toast.error(resendError || "Failed to resend. Please try again.");
        }
    }, [resendResult, resendError]);

    const handeleNavigation = () => {
        navigate("/forgotpassword");
    };
    useEffect(() => {
        if (isAuthenticated && user) {
            switch (user.role) {
                case "admin":
                    navigate("/admin/dashboard");
                    break;
                case "organization":
                    navigate("/org/dashboard");
                    break;
                default:
                    navigate("/home");
            }
        }
    }, [isAuthenticated, user, navigate]);

    return (
        <div className="w-full max-w-md flex flex-col justify-center items-center px-6">
            <AuthHeader
                title="Welcome Back"
                subtitle="Enter your correct credentials to access"
            />

            <form onSubmit={handleSubmit} className="w-full">
                <InputField
                    label="Email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    icon={<FaEnvelope />}
                    onChange={handleChange}
                    required
                />

                <div className="relative">
                    <InputField
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Enter your password"
                        icon={<FaLock />}
                        onChange={handleChange}
                        required
                    />

                    <span
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-[38px] cursor-pointer font-ui text-sm text-ink-soft hover:text-rust"
                    >
                        {showPassword ? "Hide" : "Show"}
                    </span>
                </div>

                <div className="flex items-center justify-between mb-6 mt-6 text-sm">
                    <Checkbox
                        label="Remember me"
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                rememberMe: e.target.checked,
                            }))
                        }
                    />
                    <a
                        onClick={handeleNavigation}
                        className="font-ui text-rust hover:text-rust-hover cursor-pointer"
                    >
                        Forgot Password?
                    </a>
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Sign In"}
                </Button>

                {isUnverified && (
                    <div className="mt-4 p-4 bg-warning-soft border border-warning/40 rounded-xl text-center">
                        <p className="font-ui text-ink text-sm mb-3">
                            <span className="inline-flex items-center gap-2">
                                <FaEnvelope />
                                Please verify your email before logging in.
                            </span>
                        </p>
                        <button
                            type="button"
                            onClick={handleResendVerification}
                            disabled={resendLoading}
                            className="font-ui text-sm px-4 py-2 bg-warning/20 hover:bg-warning/30 text-ink rounded-lg transition disabled:opacity-50"
                        >
                            {resendLoading
                                ? "Sending..."
                                : "Resend verification email"}
                        </button>
                    </div>
                )}

                <Divider />
                <SocialLogin />

                <div className="mt-6 text-center text-sm font-ui">
                    <p className="text-ink-soft">
                        Don't have an account?{" "}
                        <a
                            href="/register"
                            className="text-rust hover:text-rust-hover font-medium"
                        >
                            Sign Up
                        </a>
                    </p>
                </div>
            </form>
        </div>
    );
};

export default LoginForm;
