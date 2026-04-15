import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import API from "../utils/api";
import "./ResultsPage.css";

export default function ResultsPage() {
    const { electionId } = useParams();
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchResults = () => {
        axios.get(`${API}/results/${electionId}`)
            .then(res => setResults(res.data))
            .catch(() => setResults(null))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchResults();
        const interval = setInterval(fetchResults, 10000);
        return () => clearInterval(interval);
    }, [electionId]);

    const totalVotes = results?.results?.reduce((sum, c) => sum + c.voteCount, 0) || 0;
    const maxVotes = results?.results?.[0]?.voteCount || 1;

    // Format data for Recharts
    const chartData = results?.results?.map(c => ({
        name: c.name,
        votes: c.voteCount
    })).reverse() || [];

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip glass-card">
                    <p className="label">{`${payload[0].payload.name}`}</p>
                    <p className="intro">{`${payload[0].value} Votes`}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="results-page">
            {loading ? (
                <div className="results-loading-container">
                    <div className="loader-pulse"></div>
                    <p>Synchronizing Live Results...</p>
                </div>
            ) : !results ? (
                <div className="error-state">
                    <h1>Oops!</h1>
                    <p>Could not retrieve blockchain data for this election.</p>
                </div>
            ) : (
                <div className="results-container">
                    <div className="results-header">
                        <div className={`status-pill status-${results.status.toLowerCase()}`}>
                            {results.status === "ACTIVE" ? "LIVE" : results.status === "ENDED" ? "FINAL" : "PENDING"}
                        </div>
                        <h1>{results.title}</h1>
                        <p className="total-votes">Total Cast: <span>{totalVotes}</span></p>
                    </div>

                    {/* Chart Section */}
                    <div className="results-chart-section glass-card">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                                />
                                <YAxis hide />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                <Bar dataKey="votes" radius={[4, 4, 0, 0]} barSize={40}>
                                    {chartData.map((entry, index) => (
                                        <Cell 
                                            key={`cell-${index}`} 
                                            fill={results.status === "ENDED" && index === chartData.length - 1 && totalVotes > 0 ? "var(--secondary)" : "var(--accent)"} 
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="results-list">
                        {results.results.map((c, i) => {
                            const percentage = totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(1) : 0;
                            const isWinner = results.status === "ENDED" && i === 0 && totalVotes > 0;
                            
                            return (
                                <div key={i} className={`result-row glass-card ${isWinner ? "is-winner" : ""}`}>
                                    <div className="result-meta">
                                        <div className="candidate-info">
                                            <span className="rank-number">#{i + 1}</span>
                                            <span className="candidate-name">
                                                {c.name}
                                                {isWinner && <span className="winner-medal">🥇 WINNER</span>}
                                            </span>
                                        </div>
                                        <div className="vote-stats">
                                            <span className="percentage-text">{percentage}%</span>
                                            <span className="vote-count">{c.voteCount} votes</span>
                                        </div>
                                    </div>
                                    
                                    <div className="progress-container">
                                        <div 
                                            className="progress-bar-fill" 
                                            style={{ 
                                                width: `${(c.voteCount / maxVotes) * 100}%`,
                                                background: isWinner ? "var(--secondary)" : "var(--accent)"
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="results-footer">
                        <p>🔄 Data automatically updates from the blockchain every 10 seconds.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
