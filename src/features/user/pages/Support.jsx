import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
    FaEnvelope,
    FaPhone,
    FaSpinner
} from "react-icons/fa";
import { useSelector } from "react-redux";
import usePostData from "../../../hooks/PostData";
import BackButton from "../../../shared/ui/BackButton";

export default function Support() {
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);

    const { postData, loading: sending, responseError, result } = usePostData();

    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        subject: "",
        message: "",
    });


    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.subject.trim()) {
            toast.error("Please enter a subject");
            return;
        }

        if (!formData.message.trim()) {
            toast.error("Please enter your message");
            return;
        }

        try {
            const formDataToSend = new FormData();
            formDataToSend.append("name", formData.name);
            formDataToSend.append("email", formData.email);
            formDataToSend.append("subject", formData.subject);
            formDataToSend.append("message", formData.message);

            await postData(
                `${import.meta.env.VITE_API_BASE_URL}/api/support/send`,
                formDataToSend,
                token,
            );
        } catch (error) {
            console.error("Error submitting support request:", error);
        }
    };

    useEffect(() => {
        if (result?.success) {
            toast.success(
                "Support request sent successfully! We'll get back to you soon.",
            );
            setFormData({
                name: user?.name || "",
                email: user?.email || "",
                subject: "",
                message: "",
            });
        }
    }, [result, user?.email, user?.name]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError || "Failed to send support request");
        }
    }, [responseError]);

    return (
        <div className="app-shell">
            <div className="page-container--narrow pt-6 pb-0">
                <BackButton />
            </div>

            <div className="page-container--narrow py-12">
                <div className="mb-12 text-center">
                    <h1 className="page-title text-4xl md:text-5xl mb-4">
                        Support Center
                    </h1>
                    <p className="text-secondary text-lg max-w-2xl mx-auto">
                        Have a question or issue? We're here to help. Send us a
                        message and we'll respond as soon as possible.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="tile">
                        <div className="icon-circle icon-circle--info">
                            <FaEnvelope />
                        </div>
                        <h3 className="font-semibold text-primary mb-2">Email</h3>
                        <p className="text-secondary text-sm break-all">
                            aadityasigdel953@gmail.com
                        </p>
                    </div>

                    <div className="tile">
                        <div className="icon-circle icon-circle--warning">
                            <FaPhone />
                        </div>
                        <h3 className="font-semibold text-primary mb-2">Response Time</h3>
                        <p className="text-secondary text-sm">12 hours</p>
                    </div>

                    <div className="tile">
                        <div className="icon-circle icon-circle--success">
                            <div className="w-3 h-3 bg-moss rounded-full animate-pulse"></div>
                        </div>
                        <h3 className="font-semibold text-primary mb-2">Status</h3>
                        <p className="text-secondary text-sm">
                            Online & Available
                        </p>
                    </div>
                </div>

                <div className="panel panel-body--lg">
                    <h2 className="section-title text-2xl mb-8">
                        Send us a Message
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="form-label mb-2">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Your name"
                                    className="form-control"
                                />
                            </div>

                            <div>
                                <label className="form-label mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="your.email@example.com"
                                    className="form-control"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="form-label mb-2">
                                Subject <span className="text-status-danger-text">*</span>
                            </label>
                            <input
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleInputChange}
                                placeholder="What is this about?"
                                className="form-control"
                            />
                        </div>

                        <div>
                            <label className="form-label mb-2">
                                Message <span className="text-status-danger-text">*</span>
                            </label>
                            <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleInputChange}
                                placeholder="Please describe your issue or question in detail..."
                                rows={6}
                                className="form-control resize-none"
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={sending}
                                className="btn btn-primary w-full py-4 font-semibold"
                            >
                                {sending ? (
                                    <>
                                        <FaSpinner className="animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <FaEnvelope />
                                        Send Message
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="mt-16">
                    <h2 className="section-title text-2xl mb-8 text-center">
                        Frequently Asked Questions
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            {
                                q: "How quickly will I get a response?",
                                a: "We typically respond to support requests within 24 hours during business days.",
                            },
                            {
                                q: "What file types can I upload?",
                                a: "You can upload PNG, JPG files up to 5MB.",
                            },
                            {
                                q: "Can I track my support request?",
                                a: "You'll receive an email confirmation with your request ID that you can use to track progress.",
                            },
                            {
                                q: "Is there a phone support option?",
                                a: "Currently, we support email-based queries. For urgent issues, please mark them as 'Priority' in your message.",
                            },
                        ].map((faq, idx) => (
                            <div
                                key={idx}
                                className="panel panel-body"
                            >
                                <h3 className="font-semibold text-primary mb-2">
                                    {faq.q}
                                </h3>
                                <p className="text-secondary text-sm">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
