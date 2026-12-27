import { lazy, memo, Suspense } from "react";
import { FaEnvelope, FaShieldAlt } from "react-icons/fa";
import LogImg from "../../../assets/Login/LoginImg.png";
import Navbar from "../../landing/ui/Landing/Navbar";


const ForgotPasswordForm = lazy(
    () => import("../ui/Forogtopassword/ForgotpasswordForm"),
);

const FeatureTag = ({ icon, text, colorClass }) => {
    const Icon = icon;
    return (
    <div className="flex items-center gap-2 bg-paper/10 backdrop-blur-sm rounded-full px-4 py-2">
        <Icon className={`${colorClass}`} />
        <span className="font-ui text-paper text-sm sm:text-base">{text}</span>
    </div>
    );
};

const ForgotPasswordPage = () => {
    return (
        <div className="min-h-screen bg-paper">
            <Navbar />

            <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12 lg:py-16">
                <div className="flex flex-col lg:flex-row max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-xl border border-line">
                    <div className="lg:w-1/2 flex flex-col bg-ink p-6 sm:p-8 md:p-10">
                        <div className="flex flex-col items-center justify-center h-full gap-6">
                            <img
                                src={LogImg}
                                alt="Reset Password"
                                className="w-full max-w-[380px] h-auto rounded-xl"
                                loading="lazy"
                            />

                            <div className="flex gap-6">
                                <FeatureTag
                                    icon={FaEnvelope}
                                    text="Email Link"
                                    colorClass="text-moss"
                                />
                                <FeatureTag
                                    icon={FaShieldAlt}
                                    text="Secure"
                                    colorClass="text-rust"
                                />
                            </div>

                            <h1 className="font-display text-3xl md:text-4xl font-semibold text-paper text-center">
                                Forgot Password?
                            </h1>

                            <h2 className="font-ui text-xl md:text-2xl font-semibold text-rust text-center">
                                We'll send you a reset link
                            </h2>
                        </div>
                    </div>

                    <div className="lg:w-1/2 flex bg-surface p-6 sm:p-8 md:p-10">
                        <div className="w-full flex items-center justify-center">
                            <Suspense
                                fallback={
                                    <div className="font-ui text-ink text-center">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rust mx-auto mb-4"></div>
                                        <p>Loading form...</p>
                                    </div>
                                }
                            >
                                <ForgotPasswordForm />
                            </Suspense>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default memo(ForgotPasswordPage);
