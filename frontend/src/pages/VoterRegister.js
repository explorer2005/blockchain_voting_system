import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API from "../utils/api";
import { useWallet } from "../context/WalletContext";
import "./VoterRegister.css";

export default function VoterRegister() {
    const { account, connect } = useWallet();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [existingUser, setExistingUser] = useState(null);
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);

    useEffect(() => {
        const checkRegistration = async () => {
            if (!account) return;
            setChecking(true);
            try {
                const res = await axios.get(`${API}/users/me?wallet=${account}`);
                setExistingUser(res.data);
            } catch (err) {
                setExistingUser(null);
            } finally {
                setChecking(false);
            }
        };
        checkRegistration();
    }, [account]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!account) return alert("Please connect your wallet first.");
        
        setLoading(true);
        setStatus("⏳ Attesting identity to the decentralized registry...");
        try {
            const res = await axios.post(`${API}/users/register`, {
                walletAddress: account,
                name
            });
            setStatus(`✅ Registration successful! Welcome, ${name}.`);
            setExistingUser({ name, walletAddress: account });
        } catch (err) {
            setStatus(`❌ Error: ${err.response?.data?.error || "Registration failed."}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="voter-register-page">
            <div className="register-container">
                <header className="page-header">
                    <span className="accent-label">Onboarding</span>
                    <h1>Claim Your Identity</h1>
                    <p>Register your voter profile to personalize your participation across the network.</p>
                </header>

                {!account ? (
                    <div className="connect-prompt glass-card">
                        <div className="prompt-icon">🦊</div>
                        <h2>Wallet Required</h2>
                        <p>Your wallet is your unique identifier on the blockchain. Connect to continue.</p>
                        <button className="btn-primary" onClick={connect}>Connect MetaMask</button>
                    </div>
                ) : checking ? (
                    <div className="checking-prompt glass-card">
                        <div className="spinner"></div>
                        <p>Verifying registered identity...</p>
                    </div>
                ) : existingUser ? (
                    <div className="form-wrapper glass-card already-registered">
                        <div className="success-icon">✨</div>
                        <h2>Identity Found</h2>
                        <p>Welcome back, <strong>{existingUser.name}</strong>. Your wallet is already linked to this profile.</p>
                        <div className="wallet-display">{account}</div>
                        <button className="btn-primary" onClick={() => navigate("/elections")}>
                            Continue to Elections &rarr;
                        </button>
                    </div>
                ) : (
                    <div className="form-wrapper glass-card">
                        <div className="wallet-info-bar">
                            <span className="dot"></span>
                            Identifier: <strong>{account.slice(0, 12)}...{account.slice(-10)}</strong>
                        </div>

                        <form onSubmit={handleSubmit} className="voter-form">
                            <div className="form-group">
                                <label>Your Display Name</label>
                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your full name or pseudonym..."
                                    required
                                />
                                <small>This name will be visible on your voting profile.</small>
                            </div>

                            {status && (
                                <div className={`status-box ${status.includes("✅") ? "success" : "info"}`}>
                                    {status}
                                </div>
                            )}

                            <button type="submit" className="btn-submit" disabled={loading}>
                                {loading ? "Attesting..." : "Secure Registration"}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
