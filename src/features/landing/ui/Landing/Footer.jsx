import { useState } from "react";
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";
import { FaGithub, FaXmark } from "react-icons/fa6";
import PrivacyNotice from "../../pages/PrivacyNotice";
import TermsService from "../../pages/TermsOfService";
import LogoImg from "/Image/Logo.png";

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const [activeModal, setActiveModal] = useState(null);

    return (
        <footer className="bg-ink border-t border-line-strong font-ui">
            <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 px-6 py-14">
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <img
                            src={LogoImg}
                            className="w-10 h-10 rounded-lg bg-rust"
                        />
                        <span className="font-display font-semibold text-xl text-paper">
                            ResolveNow
                        </span>
                    </div>
                    <p className="text-paper-soft text-sm leading-relaxed">
                        Empowering every citizen's voice by promoting
                        transparency, awareness, and timely resolution of
                        social, political, and community issues.
                    </p>
                </div>

                <div>
                    <h4 className="font-semibold mb-4 text-lg text-paper">
                        Our Policy
                    </h4>

                    <div className="space-y-3">
                        <button
                            onClick={() => setActiveModal("privacy")}
                            className="text-paper-soft hover:text-rust transition-colors block"
                        >
                            Privacy Policy
                        </button>

                        <button
                            onClick={() => setActiveModal("terms")}
                            className="text-paper-soft hover:text-rust transition-colors block"
                        >
                            Terms of Service
                        </button>
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold mb-4 text-lg text-paper">
                        Contact
                    </h4>
                    <div className="space-y-3">
                        <a
                            href="mailto:Audityastgde@gmail.com"
                            className="text-paper-soft hover:text-rust transition-colors block"
                        >
                            Aadityasigdel953@gmail.com
                        </a>
                        <a
                            href="#"
                            className="text-paper-soft hover:text-rust transition-colors block"
                        >
                            9815874706
                        </a>
                    </div>
                    <div className="mt-6 flex gap-4">
                        <a
                            href="https://github.com/aadityasigdel"
                            className="w-10 h-10 rounded-lg bg-paper/10 hover:bg-rust flex items-center justify-center text-paper-soft hover:text-paper transition-colors"
                        >
                            <FaGithub />
                        </a>
                        <a
                            href="https://www.facebook.com/aditya.sigdel.418638/"
                            className="w-10 h-10 rounded-lg bg-paper/10 hover:bg-rust flex items-center justify-center text-paper-soft hover:text-paper transition-colors"
                        >
                            <FaFacebook />
                        </a>
                        <a
                            href="https://www.instagram.com/adityasigdel/"
                            className="w-10 h-10 rounded-lg bg-paper/10 hover:bg-rust flex items-center justify-center text-paper-soft hover:text-paper transition-colors"
                        >
                            <FaInstagram />
                        </a>
                        <a
                            href="https://www.linkedin.com/in/aaditya-sigdel-902539284/"
                            className="w-10 h-10 rounded-lg bg-paper/10 hover:bg-rust flex items-center justify-center text-paper-soft hover:text-paper transition-colors"
                        >
                            <FaLinkedin />
                        </a>
                    </div>
                </div>
            </div>

            <div className="border-t border-line-strong py-6 px-6">
                <p className="max-w-6xl mx-auto text-paper-soft/70 text-center text-sm">
                    © {currentYear} ResolveNow. All rights reserved. Making
                    society more transparent, one complaint at a time.
                </p>
            </div>
            {activeModal && (
                <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl">
                        {/* Close Button */}
                        <button
                            onClick={() => setActiveModal(null)}
                            className="fixed top-6 right-6 z-50 w-11 h-11 rounded-full bg-danger hover:bg-danger-hover text-paper flex items-center justify-center shadow-lg transition-colors"
                        >
                            <FaXmark size={22} />
                        </button>

                        {/* Render Existing Pages */}
                        {activeModal === "privacy" && <PrivacyNotice embedded />}
                        {activeModal === "terms" && <TermsService embedded />}
                    </div>
                </div>
            )}
        </footer>
    );
};

export default Footer;
