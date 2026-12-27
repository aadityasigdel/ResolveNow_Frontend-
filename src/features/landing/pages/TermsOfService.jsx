import React from "react";
import { FaFileContract } from "react-icons/fa";
import BackButton from "../../../shared/ui/BackButton";

const TERMS_SECTIONS = [
    {
        num: 1,
        title: "Acceptance & Eligibility",
        body: [
            "Welcome to ResolveNow. By accessing, registering for, or using our platform, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree, do not use the Platform.",
            "You must be at least 13 years old (or the minimum legal age in your jurisdiction) and legally capable of entering into these Terms. Organizations and administrators represent that they are authorized to act on behalf of their entity.",
        ],
    },
    {
        num: 2,
        title: "Not an Emergency Service",
        alert: "ResolveNow is NOT an emergency response service. Never use this Platform to report life-threatening emergencies, active crimes, fires, or urgent medical situations. Always contact your local emergency services (e.g., police, fire, or ambulance) directly.",
    },
    {
        num: 3,
        title: "User Accounts & Security",
        body: [
            "You must provide accurate, truthful registration details and keep your credentials confidential. You are responsible for all activity performed under your account.",
            "ResolveNow reserves the right to suspend, restrict, or terminate accounts that impersonate others, provide false information, or violate these Terms.",
        ],
    },
    {
        num: 4,
        title: "Acceptable Use & Prohibited Conduct",
        body: [
            "You agree to use ResolveNow lawfully, respectfully, and in good faith. You are solely responsible for the accuracy and legality of the reports, photos, comments, and messages you submit. Prohibited conduct includes:",
        ],
        list: [
            "Submitting false, fabricated, malicious, or defamatory complaints or accusations",
            "Harassing, threatening, stalking, or inciting hatred or violence against any individual or group",
            "Uploading non-consensual private data (doxxing), sensitive personal documents, or inappropriate/illegal imagery",
            "Impersonating public officials, organizations, moderators, or other users",
            "Attempting unauthorized access, scraping, rate-limit evasion, or introducing malware",
            "Manipulating votes, reviews, or moderation flags through automated or duplicate accounts",
        ],
    },
    {
        num: 5,
        title: "User Content, License & Moderation",
        body: [
            "You retain ownership of the content you submit. By posting complaints, photos, or reviews on ResolveNow, you grant us a non-exclusive, worldwide, royalty-free license to host, display, resize, and distribute that content solely to operate, moderate, and improve the Platform.",
            "We do not pre-screen all user submissions and do not endorse or verify user claims. However, we reserve the right—without obligation—to review, hide, remove, or escalate flagged content that violates these Terms or applicable law.",
        ],
    },
    {
        num: 6,
        title: "No Guarantee of Resolution & Third-Party Organizations",
        body: [
            "ResolveNow provides a communication and tracking bridge between community members and participating organizations. We do not control third-party organizations or public authorities and cannot guarantee that any submitted complaint will be acknowledged, acted upon, or resolved within a specific timeframe.",
        ],
    },
    {
        num: 7,
        title: "Disclaimer of Warranties & Limitation of Liability",
        body: [
            "ResolveNow is provided on an 'AS IS' and 'AS AVAILABLE' basis without warranties of any kind, express or implied, including fitness for a particular purpose, accuracy, or uninterrupted availability.",
            "To the maximum extent permitted by applicable law, ResolveNow and its maintainers shall not be liable for any indirect, incidental, consequential, or punitive damages, or for any loss of data, reputation, or third-party actions arising from user-generated content or use of the Platform.",
        ],
    },
    {
        num: 8,
        title: "Indemnification, Changes & Contact",
        body: [
            "You agree to indemnify and hold harmless ResolveNow and its maintainers from claims, damages, or legal costs arising out of your misuse of the Platform, your submitted content, or your violation of these Terms or third-party rights.",
            "We may update these Terms periodically; continued use after updates constitutes acceptance. For questions, takedown requests, or legal notices, contact aadityasigdel953@gmail.com or use our Support Center.",
        ],
    },
];

const TermsOfService = ({ embedded = false }) => {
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
                                <FaFileContract className="text-3xl" />
                            </div>
                            <div>
                                <h1 className="page-title">Terms of Service</h1>
                                <p className="meta-text mt-2 text-sm">
                                    Last Updated: November 26, 2026
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="px-8 py-10 space-y-10 text-secondary">
                        {TERMS_SECTIONS.map((sec) => (
                            <section key={sec.num} className="space-y-4">
                                <h2 className="section-title text-xl flex items-center gap-2.5 mb-0">
                                    <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm shrink-0 tabular-nums">
                                        {sec.num}
                                    </span>
                                    <span>{sec.title}</span>
                                </h2>

                                {sec.alert && (
                                    <div className="callout callout--danger p-4 rounded-xl text-sm font-medium leading-relaxed">
                                        {sec.alert}
                                    </div>
                                )}

                                {sec.body?.map((p, idx) => (
                                    <p key={idx} className="leading-relaxed text-secondary">
                                        {p}
                                    </p>
                                ))}

                                {sec.list && (
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                        {sec.list.map((item, idx) => (
                                            <li
                                                key={idx}
                                                className="inset-box flex items-start gap-2.5 p-3.5 rounded-xl"
                                            >
                                                <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                                                <span className="text-sm">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TermsOfService;
