import { useEffect, useState } from "react";
import { FaEnvelope, FaEye, FaLock, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import usePostData from "../../../../hooks/PostData.js";
import InputField from "../../../../shared/ui/InputField";
import Button from "../../../../shared/ui/Button";
import { toast } from "react-hot-toast";

export default function RegisterForm() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        accountType: "user",
        orgType: "",
        orgDescription: "",
    });

    const navigate = useNavigate();
    const { postData, loading, responseError, result } = usePostData();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = () => {
        if (!formData.name || !formData.email || !formData.password) {
            return toast.error("All fields are required!");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            return toast.error("Please enter a valid email address!");
        }

        if (formData.password.length < 6) {
            return toast.error("Password must be at least 6 characters long!");
        }

        if (formData.password !== formData.confirmPassword) {
            return toast.error("Passwords do not match!");
        }
        if (formData.accountType === "organization" && (!formData.orgType || !formData.orgDescription)) {
            return toast.error("Organization type and description are required!");
        }


        postData(import.meta.env.VITE_API_BASE_URL + "/auth/register", {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            accountType: formData.accountType,
            orgType: formData.orgType,
            orgDescription: formData.orgDescription,
        });
    };

    useEffect(() => {
        if (result) {
            toast.success(
                formData.accountType === "organization"
                    ? "Application submitted! Verify your email; an admin must approve your organization."
                    : "Registration successful! Please check your email to verify.",
            );
            setTimeout(() => navigate("/login"), 3000);
        }
    }, [result, navigate, formData.accountType]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    return (
        <div className="p-6 sm:p-8 md:p-10 bg-surface">
            <h2 className="font-display text-3xl font-semibold text-ink mb-1">Sign Up</h2>
            <div className="w-16 h-1 bg-rust mb-4 rounded-full"></div>

            <p className="font-ui text-ink-soft mb-8">
                Enter Your Correct credentials to access
            </p>

            <div className="space-y-5">
                <InputField
                    icon={<FaUser />}
                    label="UserName"
                    name="name"
                    placeholder="Enter Your username"
                    onChange={handleChange}
                />
                <label className="font-ui text-sm text-ink-soft">
                    Account type
                    <select name="accountType" value={formData.accountType} onChange={handleChange} className="form-control mt-1 w-full">
                        <option value="user">Citizen</option>
                        <option value="organization">Organization</option>
                    </select>
                </label>
                {formData.accountType === "organization" && <>
                    <InputField label="Organization type" name="orgType" placeholder="e.g. Municipality, Utility provider" onChange={handleChange} />
                    <label className="font-ui text-sm text-ink-soft">
                        Organization description
                        <textarea name="orgDescription" value={formData.orgDescription} onChange={handleChange} className="form-control mt-1 min-h-24 w-full" placeholder="Describe the organization and the areas it serves" />
                    </label>
                </>}
                <InputField
                    icon={<FaEnvelope />}
                    label="Email"
                    name="email"
                    placeholder="Enter Your Email"
                    onChange={handleChange}
                />
                <div className="relative">
                    <InputField
                        icon={<FaLock />}
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Enter the Password"
                        onChange={handleChange}
                    />

                    <span
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-[38px] cursor-pointer font-ui text-sm text-ink-soft hover:text-rust"
                    >
                        {showPassword ? "Hide" : "Show"}
                    </span>
                </div>
                <div className="relative">
                    <InputField
                        icon={<FaEye />}
                        label="Confirm Password"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Enter the Confirm Password"
                        onChange={handleChange}
                    />

                    <span
                        onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-[38px] cursor-pointer font-ui text-sm text-ink-soft hover:text-rust"
                    >
                        {showConfirmPassword ? "Hide" : "Show"}
                    </span>
                </div>
            </div>

            <Button
                onClick={handleSubmit}
                variant="primary"
                fullWidth
                disabled={loading}
                className="mt-8"
            >
                {loading ? "Registering..." : "Sign Up"}
            </Button>


            <p className="mt-6 text-center font-ui text-ink-soft text-sm">
                Already have an account?{" "}
                <a
                    href="/login"
                    className="text-rust hover:text-rust-hover font-medium cursor-pointer"
                >
                    Sign In
                </a>
            </p>
        </div>
    );
}
