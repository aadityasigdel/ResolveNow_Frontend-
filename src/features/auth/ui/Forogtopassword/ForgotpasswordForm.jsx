import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { FaArrowLeft, FaEnvelope } from "react-icons/fa";
import { Link } from "react-router-dom";
import usePostData from "../../../../hooks/PostData.js";
import InputField from "../../../../shared/ui/InputField";
import Button from "../../../../shared/ui/Button";

const ForgotPasswordForm = () => {
    const [email, setEmail] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { postData, responseError } = usePostData();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        setIsLoading(true);

        try {
            const res = await postData(
                import.meta.env.VITE_API_BASE_URL + "/auth/forgotpassword",
                { email },
            );

            if (res?.success) {
                setIsSubmitted(true);
                toast.success(`Reset link sent to ${email}`);
            } else {
                toast.error("Unable to send reset link right now. Please try again.");
            }
        } catch {
            toast.error("Server error. Try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (isSubmitted) {
        return (
            <div className="w-full max-w-md font-ui text-ink text-center">
                <h3 className="font-display text-2xl font-semibold mb-4">Check Your Email</h3>
                <p className="mb-6 text-ink-soft">
                    We've sent a password reset link to <br />
                    <span className="font-semibold text-rust">{email}</span>
                </p>
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-rust hover:text-rust-hover transition-colors"
                >
                    <FaArrowLeft size={14} />
                    Back to Login
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6">
            <InputField
                label="Email Address"
                type="email"
                icon={<FaEnvelope />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
            />

            <Button
                type="submit"
                variant="primary"
                fullWidth
                disabled={isLoading}
            >
                {isLoading ? "Sending..." : "Send Reset Link"}
            </Button>

            <div className="text-center">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 font-ui text-rust hover:text-rust-hover text-sm"
                >
                    <FaArrowLeft size={12} />
                    Back to Login
                </Link>
            </div>
        </form>
    );
};

export default ForgotPasswordForm;
