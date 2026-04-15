import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import "./Navbar.css";

export default function Navbar() {
    const { account, connect, isAdmin, disconnect } = useWallet();
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    const shortAccount = account
        ? `${account.slice(0, 6)}...${account.slice(-4)}`
        : null;

    return (
        <nav className="navbar glass-card">
            <div className="nav-container">
                <Link to="/" className="nav-logo">
                    <span className="logo-icon">🗳️</span>
                    <span className="logo-text">VoteChain</span>
                </Link>

                <div className="nav-links">
                    <Link to="/elections" className={`nav-item ${isActive("/elections") ? "active" : ""}`}>
                        Elections
                    </Link>
                    <Link to="/participate" className={`nav-item ${isActive("/participate") ? "active" : ""}`}>
                        Participate
                    </Link>
                    {isAdmin && (
                        <Link to="/admin" className={`nav-item admin-link ${isActive("/admin") ? "active" : ""}`}>
                            Admin Panel
                        </Link>
                    )}
                </div>

                <div className="nav-actions">
                    {account ? (
                        <div className="wallet-group">
                            <div className="wallet-badge glass-card">
                                <span className="status-indicator"></span>
                                {isAdmin && <span className="admin-status-tag">ADMIN</span>}
                                {shortAccount}
                            </div>
                            <button className="btn-disconnect" onClick={disconnect} title="Disconnect Wallet">
                                🔌
                            </button>
                        </div>
                    ) : (
                        <button className="btn-connect" onClick={connect}>
                            Connect Wallet
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}
