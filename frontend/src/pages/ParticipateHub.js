import React from "react";
import { useNavigate } from "react-router-dom";
import "./ParticipateHub.css";

export default function ParticipateHub() {
    const navigate = useNavigate();

    return (
        <div className="participate-page">
            <div className="hub-container">
                <header className="hub-header">
                    <span className="accent-label">Democratic Engagement</span>
                    <h1>Join the Initiative</h1>
                    <p>Choose your pathway to participate in the decentralized future.</p>
                </header>

                <div className="hub-grid">
                    <div className="hub-card glass-card" onClick={() => navigate("/register/voter")}>
                        <div className="card-icon">🆔</div>
                        <h2>Voter Identity</h2>
                        <p>Establish your official identity on the blockchain. Register your name to unlock personalized voting features.</p>
                        <span className="card-cta">Start Registration &rarr;</span>
                    </div>

                    <div className="hub-card glass-card accent" onClick={() => navigate("/register")}>
                        <div className="card-icon">🗳️</div>
                        <h2>Candidate Registry</h2>
                        <p>Apply to run in upcoming elections. Share your manifesto and let the community decide your vision.</p>
                        <span className="card-cta">Apply to Run &rarr;</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
