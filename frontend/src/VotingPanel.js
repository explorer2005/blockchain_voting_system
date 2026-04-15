import { useEffect, useState } from "react";
import axios from "axios";

export default function VotingPanel() {
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchCandidates = () => {
        axios.get("http://localhost:5000/candidates")
            .then(res => setCandidates(res.data))
            .catch(err => console.error("Fetch error:", err));
    };

    useEffect(() => {
        fetchCandidates();
    }, []);

    const startVoting = async () => {
        setLoading(true);
        try {
            const res = await axios.post("http://localhost:5000/start");
            alert(res.data.message);
        } catch (err) {
            alert("Error starting voting: " + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    const vote = async (index) => {
        setLoading(true);
        try {
            const res = await axios.post("http://localhost:5000/vote", { index });
            alert(res.data.message);
            fetchCandidates(); // Refresh counts
        } catch (err) {
            alert("Error casting vote: " + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: "rgba(0,0,0,0.8)",
            padding: "40px",
            borderRadius: "20px",
            color: "white",
            backdropFilter: "blur(15px)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            minWidth: "300px",
            zIndex: 1000
        }}>
            <h2 style={{ textAlign: "center", marginBottom: "20px" }}>🗳️ Voting System</h2>

            <button
                onClick={startVoting}
                disabled={loading}
                style={{
                    width: "100%",
                    padding: "12px",
                    marginBottom: "20px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#ff007a",
                    color: "white",
                    fontWeight: "bold",
                    cursor: loading ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 15px rgba(255, 0, 122, 0.3)"
                }}
            >
                {loading ? "Processing..." : "🚀 Start Voting Session"}
            </button>

            <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "20px" }}>
                {candidates.length === 0 ? <p>Loading candidates...</p> : candidates.map((c, i) => (
                    <div key={i} style={{ 
                        display: "flex", 
                        justifyContent: "space-between", 
                        alignItems: "center",
                        margin: "15px 0",
                        padding: "10px",
                        background: "rgba(255,255,255,0.05)",
                        borderRadius: "10px"
                    }}>
                        <div style={{ textAlign: "left" }}>
                            <p style={{ margin: 0, fontWeight: "bold" }}>{c.name}</p>
                            <p style={{ margin: 0, fontSize: "0.8em", color: "#aaa" }}>Votes: {c.voteCount}</p>
                        </div>
                        <button
                            onClick={() => vote(i)}
                            disabled={loading}
                            style={{
                                padding: "8px 20px",
                                border: "none",
                                borderRadius: "6px",
                                background: "#00f5ff",
                                color: "#000",
                                fontWeight: "bold",
                                cursor: loading ? "not-allowed" : "pointer"
                            }}
                        >
                            Vote
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}