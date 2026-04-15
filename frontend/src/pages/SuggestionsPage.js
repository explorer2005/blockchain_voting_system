import { useState, useEffect } from "react";
import axios from "axios";
import API from "../utils/api";
import { useWallet } from "../context/WalletContext";
import "./SuggestionsPage.css";

export default function SuggestionsPage() {
    const { account, connect } = useWallet();
    const [suggestions, setSuggestions] = useState([]);
    const [newSuggestion, setNewSuggestion] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchSuggestions = async () => {
        try {
            const res = await axios.get(`${API}/suggestions`);
            setSuggestions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchSuggestions();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!account) return alert("Please connect your wallet first.");

        setLoading(true);
        try {
            await axios.post(`${API}/suggestions`, {
                text: newSuggestion,
                walletAddress: account
            });
            setNewSuggestion("");
            setStatus("✅ Suggestion submitted. Thank you for your feedback!");
            fetchSuggestions();
        } catch (err) {
            setStatus("❌ Failed to submit suggestion.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="suggestions-page">
            <div className="suggestions-container">
                <header className="page-header">
                    <span className="accent-label">Community Voice</span>
                    <h1>Platform Feedback</h1>
                    <p>Help us shape the future of decentralized governance. Share your ideas or report issues directly to the DAO.</p>
                </header>

                {!account ? (
                    <div className="connect-prompt glass-card">
                        <div className="prompt-icon">🦊</div>
                        <h2>Wallet Required</h2>
                        <p>You must be connected to cast your influence and share suggestions on the platform.</p>
                        <button className="btn-primary" onClick={connect}>Connect MetaMask</button>
                    </div>
                ) : (
                    <div className="form-wrapper glass-card">
                        <form onSubmit={handleSubmit} className="premium-form">
                            <div className="form-group">
                                <label>Your Suggestion</label>
                                <textarea
                                    value={newSuggestion}
                                    onChange={(e) => setNewSuggestion(e.target.value)}
                                    placeholder="Enter your thoughts, feature requests, or feedback..."
                                    rows="5"
                                    required
                                />
                            </div>

                            <div className="identity-marker">
                                <span className="dot"></span>
                                Connected: <strong>{account.slice(0, 10)}...{account.slice(-8)}</strong>
                            </div>

                            {status && (
                                <div className={`status-note ${status.includes("✅") ? "success" : "info"}`}>
                                    {status}
                                </div>
                            )}

                            <button type="submit" className="btn-submit" disabled={loading}>
                                {loading ? "Transmitting..." : "Send Suggestion →"}
                            </button>
                        </form>
                    </div>
                )}

                <div className="suggestions-feed">
                    <h2 className="feed-title">Recent Community Insights</h2>
                    <div className="feed-list">
                        {suggestions.length === 0 ? (
                            <p className="no-data">No suggestions yet. Be the first to speak up!</p>
                        ) : (
                            suggestions.map((s, i) => (
                                <div key={i} className="suggestion-item glass-card">
                                    <p className="suggestion-text">"{s.text}"</p>
                                    <div className="suggestion-footer">
                                        <span className="author">{s.walletAddress.slice(0, 6)}...{s.walletAddress.slice(-4)}</span>
                                        <span className="date">{new Date(s.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
