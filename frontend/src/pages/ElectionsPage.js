import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API from "../utils/api";
import { useWallet } from "../context/WalletContext";
import "./ElectionsPage.css";

export default function ElectionsPage() {
    const { account } = useWallet();
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        axios.get(`${API}/elections`)
            .then(res => setElections(res.data))
            .catch(err => console.error("Failed to load elections:", err.message))
            .finally(() => setLoading(false));
    }, []);

    const renderStatus = (status) => {
        const s = status.toUpperCase();
        return (
            <div className={`status-tag status-${s.toLowerCase()}`}>
                <span className="pulse-dot"></span>
                {s}
            </div>
        );
    };

    return (
        <div className="elections-page">
            <div className="elections-container">
                <div className="elections-header">
                    <span className="header-label">Voting Portal</span>
                    <h1>Public Elections</h1>
                    <p>Select an active election to participate or view finalized blockchain results.</p>
                </div>

                {loading ? (
                    <div className="elections-loading">
                        <div className="spinner"></div>
                        <p>Fetching Blockchain Registry...</p>
                    </div>
                ) : elections.length === 0 ? (
                    <div className="empty-state glass-card">
                        <div className="empty-icon">📭</div>
                        <h2>No elections scheduled</h2>
                        <p>Check back later or contact the administrator to initiate a new poll.</p>
                    </div>
                ) : (
                    <div className="elections-grid">
                        {elections.map(e => (
                            <div
                                key={e._id}
                                className="election-card glass-card"
                                onClick={() => navigate(`/elections/${e._id}`)}
                            >
                                <div className="card-header">
                                    {renderStatus(e.status)}
                                    <span className="created-at">{new Date(e.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="card-body">
                                    <h2>{e.title}</h2>
                                    <p>{e.description || "View election details and candidates."}</p>
                                </div>
                                <div className="card-footer">
                                    <span className="cta-link">View Participation &rarr;</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
