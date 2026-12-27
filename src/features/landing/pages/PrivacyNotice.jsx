import React from "react";
import { FaShieldAlt } from "react-icons/fa";
import BackButton from "../../../shared/ui/BackButton";

const SECTIONS = [
    {
        num: 1,
        title: "Scope & Who We Are",
        body: [
            "ResolveNow ('we', 'our', 'the Platform') is a community issue-reporting and civic collaboration platform. This Privacy Policy explains how we collect, use, store, share, and protect your personal information when you access or use our web application and related services.",
            "By creating an account or using ResolveNow, you acknowledge the practices described in this Privacy Policy.",
        ],
    },
    {
        num: 2,
        title: "Information We Collect",
        body: [
            "We collect only the information needed to operate the Platform, verify accounts, display community reports, and maintain safety:",
        ],
        list: [
            {
                label: "Account & Profile Data",
                detail: "Name, email address, encrypted password, role (citizen, organization, or admin), and optional phone number, address, bio, and profile avatar.",
            },
            {
                label: "Reports & Community Content",
                detail: "Complaint titles, descriptions, categories, priority levels, votes, reviews, flags, and photo evidence you upload.",
            },
            {
                label: "Location Data",
                detail: "Street/landmark addresses you enter and optional GPS coordinates (latitude/longitude) when you choose 'Use Current Location' to place reports on the map or load nearby feed items.",
            },
            {
                label: "Messages & Connections",
                detail: "Friend requests, friend connections, and direct messages or images exchanged with other users or organizations.",
            },
            {
                label: "Technical & Preference Data",
                detail: "Authentication tokens and UI preferences (selected theme, custom colors, layout density, reduced-motion, and alert settings) stored locally in your browser.",
            },
        ],
    },
    {
        num: 3,
        title: "How We Use Your Information",
        body: [
            "We process your information strictly for legitimate platform operations:",
        ],
        grid: [
            {
                title: "Service Delivery",
                desc: "Authenticate your account, display nearby community issues, and route reports to relevant organizations.",
            },
            {
                title: "Notifications & Support",
                desc: "Send account verification, password reset emails, complaint status updates, and responses to support inquiries.",
            },
            {
                title: "Safety & Moderation",
                desc: "Review flagged complaints, prevent spam or abuse, enforce our Terms of Service, and maintain audit logs.",
            },
            {
                title: "Platform Reliability",
                desc: "Monitor errors, prevent unauthorized access, and improve accessibility and performance.",
            },
        ],
    },
    {
        num: 4,
        title: "Public Visibility & Third-Party Sharing",
        body: [
            "Community reports (title, description, category, location, uploaded photo evidence, and your display name) are visible to other logged-in users and participating organizations so issues can be discussed and resolved. Please avoid uploading sensitive personal documents, private faces, or confidential information in public complaint photos or text.",
            "We do not sell or rent your personal data. We share data only with essential service providers needed to run the Platform:",
        ],
        list: [
            {
                label: "Cloud Image Hosting (Cloudinary)",
                detail: "Stores and serves complaint and resolution proof images.",
            },
            {
                label: "Mapping & Sign-In (Google)",
                detail: "Google Maps renders geographic locations; Google OAuth is used only if you choose to sign in with Google.",
            },
            {
                label: "Email Delivery",
                detail: "Used to send verification links, password resets, and support replies.",
            },
            {
                label: "Legal Compliance",
                detail: "We may disclose information if required by applicable law, court order, or to protect the safety and rights of users and the public.",
            },
        ],
    },
    {
        num: 5,
        title: "Data Retention & Security",
        body: [
            "Passwords are stored using strong one-way cryptographic hashing, and authenticated API requests are protected with signed tokens. We retain account and report data only as long as your account is active or as required for moderation, audit integrity, and legal compliance.",
            "While we apply industry-standard safeguards, no internet transmission or storage system is 100% immune from risk. You are responsible for keeping your password confidential.",
        ],
    },
    {
        num: 6,
        title: "Your Rights & Choices",
        body: [
            "Depending on your jurisdiction, you have the right to access, correct, or request deletion of your personal data:",
        ],
        list: [
            {
                label: "Update Profile & Preferences",
                detail: "Edit your name, bio, contact info, avatar, password, and notification preferences directly in Profile and Settings.",
            },
            {
                label: "Location Control",
                detail: "GPS sharing is optional and triggered only when your browser grants permission; you can revoke it at any time in browser settings.",
            },
            {
                label: "Account & Data Requests",
                detail: "Contact us at aadityasigdel953@gmail.com to request account deletion or data export, subject to legal or moderation record retention.",
            },
        ],
    },
    {
        num: 7,
        title: "Children's Privacy & Policy Updates",
        body: [
            "ResolveNow is not intended for children under 13 years of age (or the minimum legal age in your country). We do not knowingly collect personal data from minors without parental consent.",
            "We may update this Privacy Policy as the Platform evolves. Material updates will be reflected by updating the 'Last Updated' date above.",
        ],
    },
];

const PrivacyNotice = ({ embedded = false }) => {
    return (
        <div className="app-shell flex flex-col">
            <main className="flex-grow container mx-auto px-4 py-12 sm:px-6 lg:px-8">
                {!embedded && (
                    <div className="max-w-4xl mx-auto mb-4">
                        <BackButton />
                    </div>
                )}
                <div className="page-container--narrow p-0 panel rounded-3xl">
                    <div className="bg-recessed px-8 py-12 border-b border-border">
                        <div className="flex items-center gap-4">
                            <div className="icon-badge w-16 h-16 rounded-2xl">
                                <FaShieldAlt className="text-3xl" />
                            </div>
                            <div>
                                <h1 className="page-title">Privacy Policy</h1>
                                <p className="meta-text mt-2 text-sm">
                                    Last Updated: November 26, 2026
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="px-8 py-10 space-y-10 text-secondary">
                        {SECTIONS.map((sec) => (
                            <section key={sec.num} className="space-y-4">
                                <h2 className="section-title text-xl flex items-center gap-2.5 mb-0">
                                    <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm shrink-0 tabular-nums">
                                        {sec.num}
                                    </span>
                                    <span>{sec.title}</span>
                                </h2>

                                {sec.body?.map((p, idx) => (
                                    <p key={idx} className="leading-relaxed text-secondary">
                                        {p}
                                    </p>
                                ))}

                                {sec.list && (
                                    <ul className="space-y-2.5 mt-3">
                                        {sec.list.map((item, idx) => (
                                            <li
                                                key={idx}
                                                className="inset-box p-3.5 rounded-xl flex items-start gap-2.5"
                                            >
                                                <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                                                <div className="text-sm">
                                                    <span className="font-semibold text-primary">
                                                        {item.label}:{" "}
                                                    </span>
                                                    <span className="text-secondary">
                                                        {item.detail}
                                                    </span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {sec.grid && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {sec.grid.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="inset-box p-4 rounded-xl"
                                            >
                                                <h3 className="text-sm font-semibold text-primary mb-1">
                                                    {item.title}
                                                </h3>
                                                <p className="meta-text leading-relaxed">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PrivacyNotice;
