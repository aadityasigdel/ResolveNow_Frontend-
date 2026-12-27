import { lazy, memo, Suspense } from "react";
import { FaCheckCircle, FaShieldAlt } from "react-icons/fa";
import LogImg from "../../../assets/Login/LoginImg.png";
import Navbar from "../../landing/ui/Landing/Navbar";

const LoginForm = lazy(
    () => import("../ui/Login/LoginForm"),
);

const FeatureTag = memo(function FeatureTag({ icon, text, colorClass }) {
    const Icon = icon;
    return (
        <div className="flex items-center gap-2">
            <Icon className={`${colorClass} text-lg`} />
            <span className="font-ui text-ink-soft font-medium">{text}</span>
        </div>
    );
});

const LoginPage = () => {
    return (
        <div className="min-h-screen bg-paper">

            <Navbar />

            <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12 lg:py-16">
                <div className="flex flex-col lg:flex-row max-w-6xl mx-auto rounded-2xl overflow-hidden border border-line">

                    <div className="lg:w-1/2 flex flex-col bg-surface p-6 sm:p-8 md:p-10">
                        <div className="flex flex-col items-center justify-center h-full gap-6">
                            <img
                                src={LogImg}
                                alt="Secure Login"
                                className="w-full max-w-[380px] h-auto rounded-xl"
                            />

                            <div className="flex gap-6">
                                <FeatureTag
                                    icon={FaCheckCircle}
                                    text="Fast"
                                    colorClass="text-moss"
                                />
                                <FeatureTag
                                    icon={FaShieldAlt}
                                    text="Secure"
                                    colorClass="text-rust"
                                />
                            </div>

                            <h1 className="font-display text-3xl md:text-4xl font-semibold text-ink text-center">
                                Welcome Back
                            </h1>

                            <h2 className="font-ui text-xl md:text-2xl font-semibold text-rust text-center">
                                Login to Your Account
                            </h2>
                        </div>
                    </div>


                    <div className="lg:w-1/2 flex bg-paper p-6 sm:p-8 md:p-10">
                        <div className="w-full flex items-center justify-center">
                            <LoginForm />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default memo(LoginPage);
