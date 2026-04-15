import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import API from "../utils/api";
import { useWallet } from "../context/WalletContext";
import "./CandidateRegister.css";

export default function CandidateRegister() {
    const { account, connect } = useWallet();
    const [searchParams] = useSearchParams();
    const urlElectionId = searchParams.get("electionId");

    const [elections, setElections] = useState([]);
    const [form, setForm] = useState({
        electionId: urlElectionId || "",
        name: "",
        party: "",
        manifesto: ""
    });
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Fetch upcoming elections for the dropdown if needed
        axios.get(`${API}/elections`)
            .then(res => {
                const upcoming = res.data.filter(e => e.status === "UPCOMING");
                setElections(upcoming);
            })
            .catch(err => console.error("Failed to load elections", err));
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!account) return alert("Please connect your wallet first.");
        if (!form.electionId) return alert("Please select an election.");
        
        setLoading(true);
        setStatus("⏳ Submitting application to the registry...");
        try {
            const res = await axios.post(`${API}/candidates/register`, {
                ...form,
                walletAddress: account
            });
            setStatus(`✅ Registration submitted! ${res.data.message}`);
            setForm({ electionId: urlElectionId || "", name: "", party: "", manifesto: "" });
        } catch (err) {
            setStatus(`❌ ${err.response?.data?.error || "Submission failed. Please check the Election ID."}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-container">
                <header className="page-header">
                    <span className="accent-label">Democratic Participation</span>
                    <h1>Run for Office</h1>
                    <p>Enter your candidacy for an upcoming election. Your profile will be reviewed on-chain by the administrator.</p>
                </header>

                {!account ? (
                    <div className="connect-prompt glass-card">
                        <div className="prompt-icon">🦊</div>
                        <h2>Wallet Required</h2>
                        <p>A blockchain identity is required to register as a candidate and participate in the democratic process.</p>
                        <button className="btn-primary" onClick={connect}>Connect MetaMask</button>
                    </div>
                ) : (
                    <div className="form-wrapper glass-card">
                        <div className="wallet-status-bar">
                            <span className="dot"></span>
                            Connected: <strong>{account.slice(0, 10)}...{account.slice(-8)}</strong>
                        </div>

                        <form onSubmit={handleSubmit} className="premium-form">
                            <div className="form-grid">
                                <div className="form-group full-width">
                                    <label>Target Election</label>
                                    {urlElectionId ? (
                                        <input
                                            value={elections.find(e => e._id === urlElectionId)?.title || "Loading Context..."}
                                            disabled
                                            className="prefilled-input"
                                        />
                                    ) : (
                                        <select
                                            name="electionId"
                                            value={form.electionId}
                                            onChange={handleChange}
                                            className="glass-select"
                                            required
                                        >
                                            <option value="">-- Choose an Election --</option>
                                            {elections.map(e => (
                                                <option key={e._id} value={e._id}>{e.title}</option>
                                            ))}
                                        </select>
                                    )}
                                    <small>You are applying for a specific seat in the legislative registry.</small>
                                </div>

                                <div className="form-group">
                                    <label>Full Legal Name</label>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="e.g. Elena Rodriguez"
                                        required
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label>Party / Affiliation (optional)</label>
                                    <input
                                        name="party"
                                        value={form.party}
                                        onChange={handleChange}
                                        placeholder="e.g. Independent, Global Reform..."
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label>Vision Statement / Manifesto</label>
                                    <textarea
                                        name="manifesto"
                                        value={form.manifesto}
                                        onChange={handleChange}
                                        placeholder="Describe your goals and vision for the electorate..."
                                        rows={6}
                                        required
                                    />
                                </div>
                            </div>

                            {status && (
                                <div className={`status-box ${status.includes("✅") ? "success" : "info"}`}>
                                    {status}
                                </div>
                            )}

                            <button type="submit" className="btn-submit" disabled={loading}>
                                {loading ? "Processing..." : "Submit Candidacy"}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
