import { useEffect, useState } from "react";
import ScrollScene from "../ScrollScene";
import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

const SCROLL_MESSAGES = [
    { title: "Secure Voting", threshold: [0.1, 0.25] },
    { title: "Blockchain Verified", threshold: [0.3, 0.45] },
    { title: "One Person, One Vote", threshold: [0.5, 0.65] },
    { title: "Trustless & Transparent", threshold: [0.7, 0.85] }
];

export default function LandingPage() {
    const [activeMessage, setActiveMessage] = useState("");
    const [showCTA, setShowCTA] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const maxScroll = document.body.scrollHeight - window.innerHeight;
            const progress = scrollTop / maxScroll;

            // Update Active Message
            const current = SCROLL_MESSAGES.find(m => 
                progress >= m.threshold[0] && progress <= m.threshold[1]
            );
            setActiveMessage(current ? current.title : "");

            // Update CTA visibility
            setShowCTA(progress > 0.9);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="landing-page">
            <ScrollScene />

            {/* Initial Hero — fades as user scrolls */}
            <div className="landing-hero" style={{ opacity: 1 - window.scrollY / 500 }}>
                <div className="hero-label">Decentralized · Transparent · Trustless</div>
                <h1>The Future of<br />Democratic Voting</h1>
                <p>Every vote recorded on the blockchain. No manipulation. No middlemen.</p>
                <div className="scroll-hint">Scroll to explore ↓</div>
            </div>

            {/* Dynamic Scrollytelling Overlays */}
            <div className="overlay-container">
                <div className={`scroll-message ${activeMessage ? "visible" : ""}`}>
                    {activeMessage}
                </div>
            </div>

            {/* Scroll CTA — appears at the end */}
            <div className={`scroll-cta ${showCTA ? "visible" : ""}`}>
                <div className="cta-card glass-card">
                    <h2>🗳️ Ready to participate?</h2>
                    <p>Enter the ecosystem and make your voice heard with the security of blockchain.</p>
                    <div className="cta-buttons">
                        <button className="btn-cta-primary" onClick={() => navigate("/participate")}>
                            Join as Participant
                        </button>
                        <button className="btn-cta-secondary" onClick={() => navigate("/elections")}>
                            Browse Elections
                        </button>
                    </div>
                </div>
            </div>

            {/* Spacer for scroll */}
            <div style={{ height: "600vh" }} />
        </div>
    );
}
