import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ethers } from "ethers";
import API from "../utils/api";
import { useWallet } from "../context/WalletContext";
import { CONTRACT_ADDRESS } from "../utils/contractConfig";
import ElectionManagerABI from "../utils/ElectionManagerABI.json";
import "./ElectionDetail.css";

export default function ElectionDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { account, signer } = useWallet();
    const [election, setElection] = useState(null);
    const [user, setUser] = useState(null);
    const [hasVoted, setHasVoted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [voting, setVoting] = useState(false);
    const [message, setMessage] = useState("");

    const fetchElection = async () => {
        try {
            const res = await axios.get(`${API}/elections/${id}`);
            setElection(res.data);
        } catch (err) {
            setMessage("❌ Failed to load election details.");
        } finally {
            setLoading(false);
        }
    };

    const fetchUser = async () => {
        if (!account) return;
        try {
            const res = await axios.get(`${API}/users/me?wallet=${account}`);
            setUser(res.data);
        } catch (err) {
            setUser(null);
        }
    };

    const checkVoteStatus = async () => {
        if (!account || !id || !election) return;
        try {
            const res = await axios.get(`${API}/vote/status?electionId=${election.contractElectionId}&wallet=${account}`);
            setHasVoted(res.data.hasVoted);
        } catch (err) {
            console.error("Failed to check vote status:", err);
        }
    };

    useEffect(() => {
        fetchElection();
    }, [id]);

    useEffect(() => {
        if (election) {
            checkVoteStatus();
            fetchUser();
        }
    }, [account, election]);

    const castVote = async (candidateIndex) => {
        if (!account || !signer) return alert("Please connect your wallet first.");
        
        setVoting(true);
        setMessage("⏳ Preparing secure on-chain transaction...");
        
        try {
            const contract = new ethers.Contract(CONTRACT_ADDRESS, ElectionManagerABI, signer);
            
            const tx = await contract.vote(election.contractElectionId, candidateIndex);
            setMessage("⏳ Transaction sent. Waiting for blockchain confirmation...");
            
            await tx.wait();
            
            setMessage("✅ Vote recorded successfully on the blockchain.");
            setHasVoted(true);
            fetchElection();
        } catch (err) {
            console.error("Voting error:", err);
            let errorMsg = "❌ Voting failed. Please try again.";
            
            if (err.code === "ACTION_REJECTED") {
                errorMsg = "❌ Transaction rejected by user.";
            } else if (err.data?.message) {
                errorMsg = `❌ Contract: ${err.reason || err.data.message}`;
            } else if (err.reason) {
                errorMsg = `❌ ${err.reason}`;
            }
            
            setMessage(errorMsg);
        } finally {
            setVoting(false);
        }
    };

    if (loading) return (
        <div className="detail-loading-container">
            <div className="spinner"></div>
            <p>Accessing Election Registry...</p>
        </div>
    );

    if (!election) return (
        <div className="detail-error-container">
            <h1>404</h1>
            <p>Election not found.</p>
            <button className="btn-back" onClick={() => navigate("/elections")}>Return to Elections</button>
        </div>
    );

    const status = election.status.toLowerCase();

    return (
        <div className="election-detail-page">
            <div className="detail-container">
                <div className="detail-header">
                    <div className="header-top">
                        <button className="btn-back-link" onClick={() => navigate("/elections")}>&larr; All Elections</button>
                        <div className={`status-pill status-${status}`}>
                            {status === "active" ? "LIVE" : status === "ended" ? "FINAL" : "UPCOMING"}
                        </div>
                    </div>
                    
                    <div className="header-meta">
                        <h1>{election.title}</h1>
                        <p className="description">{election.description}</p>
                        
                        <div className="header-actions">
                            {hasVoted && <div className="voted-badge glass-card">✅ You have cast your vote</div>}
                            {status === "ended" && (
                                <button className="btn-results-link" onClick={() => navigate(`/results/${id}`)}>
                                    📊 View Final Results
                                </button>
                            )}
                            {status === "active" && (
                                <button className="btn-results-link secondary" onClick={() => navigate(`/results/${id}`)}>
                                    📈 Track Live Results
                                </button>
                            )}
                            {status === "upcoming" && (
                                <button className="btn-apply-candidate" onClick={() => navigate(`/register?electionId=${id}`)}>
                                    📜 Apply as Candidate
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="identity-overlay glass-card">
                        {user ? (
                            <p>Logged in as: <strong>{user.name}</strong></p>
                        ) : (
                            <p className="anonymous-note">
                                👤 Voting anonymously. <span onClick={() => navigate("/register/voter")}>Register</span> to link your identity.
                            </p>
                        )}
                    </div>

                    {message && (
                        <div className={`status-toast glass-card ${message.includes("✅") ? "success" : message.includes("❌") ? "error" : "info"}`}>
                            {message}
                            <button className="close-toast" onClick={() => setMessage("")}>×</button>
                        </div>
                    )}
                </div>

                <div className="candidates-section">
                    <div className="section-title">
                        <h2>Candidates</h2>
                        {status === "active" && !hasVoted && <p>Select a representative to cast your decentralized vote.</p>}
                    </div>

                    <div className="candidates-grid">
                        {election.candidates?.map((c, i) => (
                            <div key={i} className={`candidate-card glass-card ${status !== "active" || hasVoted ? "disabled" : ""}`}>
                                <div className="candidate-avatar">{c.name.charAt(0).toUpperCase()}</div>
                                <div className="candidate-info">
                                    <h3>{c.name}</h3>
                                    <p className="manifesto">{c.manifesto || "Certified candidate for democratic representation."}</p>
                                </div>
                                <div className="card-footer">
                                    <div className="vote-display">
                                        <span className="vote-count">{c.voteCount}</span>
                                        <span className="vote-label">votes cast</span>
                                    </div>
                                    {status === "active" && !hasVoted && (
                                        <button
                                            className="btn-vote"
                                            onClick={() => castVote(c.index)}
                                            disabled={voting}
                                        >
                                            {voting ? "..." : "Vote"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
