import { useEffect, useState } from "react";
import axios from "axios";
import { ethers } from "ethers";
import API from "../utils/api";
import { useWallet } from "../context/WalletContext";
import { CONTRACT_ADDRESS } from "../utils/contractConfig";
import ElectionManagerABI from "../utils/ElectionManagerABI.json";
import "./AdminPanel.css";

export default function AdminPanel() {
    const { account, signer, isAdmin, disconnect } = useWallet();

    // Create election form
    const [electionForm, setElectionForm] = useState({
        title: "", description: "", candidateNames: ""
    });
    const [statusMsg, setStatusMsg] = useState("");

    // Elections list
    const [elections, setElections] = useState([]);

    // Suggestions list
    const [suggestions, setSuggestions] = useState([]);

    // Pending candidates
    const [candidates, setCandidates] = useState([]);
    const [selectedElectionId, setSelectedElectionId] = useState("");

    const [loading, setLoading] = useState(false);

    // Auth header now uses account address directly
    const authHeaders = { headers: { "admin-address": account } };

    // ── FETCH DATA ──────────────────────────────────────────────────────────────
    const fetchElections = () => {
        axios.get(`${API}/elections`).then(res => setElections(res.data)).catch(() => {});
    };

    const fetchSuggestions = () => {
        if (!isAdmin) return;
        axios.get(`${API}/suggestions`, authHeaders).then(res => setSuggestions(res.data)).catch(() => {});
    };

    const fetchCandidates = (electionId) => {
        if (!electionId) return;
        axios.get(`${API}/candidates/${electionId}`).then(res => setCandidates(res.data)).catch(() => {});
    };

    useEffect(() => { 
        fetchElections(); 
        if (isAdmin) fetchSuggestions(); 
    }, [isAdmin, account]);

    useEffect(() => { 
        if (selectedElectionId) fetchCandidates(selectedElectionId); 
    }, [selectedElectionId]);

    // ── CREATE ELECTION (FRONTEND SIGNED) ───────────────────────────────────────
    const handleCreateElection = async (e) => {
        e.preventDefault();
        if (!signer) return;

        const names = electionForm.candidateNames.split(",").map(n => n.trim()).filter(Boolean);
        if (names.length === 0) {
            return setStatusMsg("❌ At least one initial candidate is required on-chain.");
        }

        setLoading(true);
        setStatusMsg("⏳ Initializing on blockchain...");
        
        try {
            const contract = new ethers.Contract(CONTRACT_ADDRESS, ElectionManagerABI, signer);

            // 1. Transaction to Blockchain
            const tx = await contract.createElection(electionForm.title, names);
            setStatusMsg("⏳ Transaction sent. Waiting for block confirmation...");
            const receipt = await tx.wait();

            // 2. Extract On-Chain ID from event
            const event = receipt.logs
                .map(log => {
                    try { return contract.interface.parseLog(log); } 
                    catch (e) { return null; }
                })
                .find(ev => ev && ev.name === "ElectionCreated");

            if (!event) throw new Error("Could not find ElectionCreated event");
            const contractId = Number(event.args.electionId);

            // 3. Sync metadata to Backend/DB
            await axios.post(`${API}/elections`, {
                contractElectionId: contractId,
                title: electionForm.title,
                description: electionForm.description
            }, authHeaders);

            setStatusMsg(`✅ Election "${electionForm.title}" deployed!`);
            setElectionForm({ title: "", description: "", candidateNames: "" });
            fetchElections();
            
            // Auto-clear message
            setTimeout(() => setStatusMsg(""), 5000);
        } catch (err) {
            console.error(err);
            setStatusMsg(`❌ Error: ${err.reason || err.message}`);
        } finally {
            setLoading(false);
        }
    };

    // ── START / END ELECTION (FRONTEND SIGNED) ──────────────────────────────────
    const changeElectionStatus = async (electionId, contractId, action) => {
        if (!signer) return;
        setLoading(true);
        try {
            const contract = new ethers.Contract(CONTRACT_ADDRESS, ElectionManagerABI, signer);
            
            // 1. Update On-Chain
            let tx;
            if (action === "start") tx = await contract.startVoting(contractId);
            else tx = await contract.endVoting(contractId);
            
            await tx.wait();

            // 2. Sync to DB
            const newStatus = action === "start" ? "ACTIVE" : "ENDED";
            await axios.patch(`${API}/elections/${electionId}/status`, { status: newStatus }, authHeaders);
            
            fetchElections();
        } catch (err) {
            alert(`Error: ${err.reason || err.message}`);
        } finally {
            setLoading(false);
        }
    };

    // ── APPROVE CANDIDATE (HYBRID FLOW) ─────────────────────────────────────────
    const approveCandidate = async (candidate) => {
        if (!signer) return;
        setLoading(true);
        try {
            // 1. Backend Pre-Approve (DB metadata)
            await axios.patch(`${API}/candidates/${candidate._id}/approve`, {}, authHeaders);
            
            // 2. Frontend Blockchain Transaction
            const election = elections.find(e => e._id === candidate.electionId);
            const contract = new ethers.Contract(CONTRACT_ADDRESS, ElectionManagerABI, signer);
            
            const tx = await contract.addCandidate(election.contractElectionId, candidate.name);
            const receipt = await tx.wait();

            // 3. Extract Index and Sync back to DB
            const event = receipt.logs
                .map(log => {
                    try { return contract.interface.parseLog(log); } 
                    catch (e) { return null; }
                })
                .find(ev => ev && ev.name === "CandidateAdded");

            if (event) {
                const index = Number(event.args.candidateIndex);
                await axios.patch(`${API}/candidates/${candidate._id}/sync`, { candidateIndex: index }, authHeaders);
            }

            fetchCandidates(selectedElectionId);
        } catch (err) {
            alert(`Error: ${err.reason || err.message}`);
        } finally {
            setLoading(false);
        }
    };

    // ── DELETE SUGGESTION ───────────────────────────────────────────────────────
    const deleteSuggestion = async (id) => {
        try {
            await axios.delete(`${API}/suggestions/${id}`, authHeaders);
            fetchSuggestions();
        } catch (err) {
            alert(`Error: ${err.response?.data?.error}`);
        }
    };

    if (!account) return <div className="admin-page-empty"><p>Please connect your wallet first.</p></div>;
    if (!isAdmin) return <div className="admin-page-empty"><p>🚫 Access Denied: Admin wallet not detected.</p></div>;

    return (
        <div className="admin-dashboard-page">
            <div className="admin-container">
                <div className="admin-header-row">
                    <div className="header-left">
                        <span className="admin-label">Admin Control</span>
                        <h1>Management Dashboard</h1>
                    </div>
                    <div className="admin-profile glass-card">
                        <span className="dot"></span>
                        <p>{account.slice(0, 8)}...{account.slice(-6)}</p>
                    </div>
                </div>

                <div className="admin-sections-grid">
                    {/* ── Deployment ── */}
                    <section className="admin-card glass-card">
                        <h2>🗳️ Deploy Election</h2>
                        <form onSubmit={handleCreateElection} className="deploy-form">
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    placeholder="Enter election title..."
                                    value={electionForm.title}
                                    onChange={e => setElectionForm({ ...electionForm, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    placeholder="Brief overview of the election..."
                                    value={electionForm.description}
                                    onChange={e => setElectionForm({ ...electionForm, description: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Initial Candidates</label>
                                <input
                                    placeholder="Alice, Bob, Charlie (optional)"
                                    value={electionForm.candidateNames}
                                    onChange={e => setElectionForm({ ...electionForm, candidateNames: e.target.value })}
                                />
                            </div>
                            {statusMsg && <div className={`status-note ${statusMsg.includes("✅") ? "success" : "info"}`}>{statusMsg}</div>}
                            <button type="submit" className="btn-deploy" disabled={loading}>
                                {loading ? "Deploying..." : "Initialize on Blockchain"}
                            </button>
                        </form>
                    </section>

                    {/* ── Lifecycle ── */}
                    <section className="admin-card glass-card">
                        <h2>📋 Election Lifecycle</h2>
                        <div className="election-manage-table">
                            {elections.map(e => (
                                <div key={e._id} className="manage-row">
                                    <div className="el-meta">
                                        <strong>{e.title}</strong>
                                        <span className={`status-badge status-${e.status.toLowerCase()}`}>{e.status}</span>
                                    </div>
                                    <div className="el-actions">
                                        {e.status === "UPCOMING" && (
                                            <button className="btn-lifecycle start" onClick={() => changeElectionStatus(e._id, e.contractElectionId, "start")} disabled={loading}>
                                                ▶ Start
                                            </button>
                                        )}
                                        {e.status === "ACTIVE" && (
                                            <button className="btn-lifecycle end" onClick={() => changeElectionStatus(e._id, e.contractElectionId, "end")} disabled={loading}>
                                                ⏹ End
                                            </button>
                                        )}
                                        {e.status === "ENDED" && <span className="final-label">Finalized</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── Approvals ── */}
                    <section className="admin-card glass-card full-width">
                        <h2>👤 Candidate Verification Queue</h2>
                        <div className="approval-controls">
                            <select
                                value={selectedElectionId}
                                onChange={e => setSelectedElectionId(e.target.value)}
                                className="election-select glass-card"
                            >
                                <option value="">Select an election to review applications...</option>
                                {elections.map(e => (
                                    <option key={e._id} value={e._id}>{e.title}</option>
                                ))}
                            </select>
                        </div>

                        {selectedElectionId && candidates.length === 0 ? (
                            <p className="empty-note">No pending applications found for this election.</p>
                        ) : (
                            <div className="approval-list">
                                {candidates.map((c) => (
                                    <div key={c._id} className="approval-row glass-card">
                                        <div className="c-details">
                                            <strong>{c.name}</strong>
                                            <span className="c-wallet">{c.walletAddress}</span>
                                            <p>{c.manifesto}</p>
                                        </div>
                                        <div className="c-action">
                                            {c.isApproved && c.candidateIndex !== undefined ? (
                                                <span className="synced-badge">✅ On-Chain (Idx {c.candidateIndex})</span>
                                            ) : (
                                                <button
                                                    className="btn-approve-sync"
                                                    onClick={() => approveCandidate(c)}
                                                    disabled={loading}
                                                >
                                                    Approve & Finalize
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
