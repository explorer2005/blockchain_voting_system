import React from "react";
import "./LoadingSplash.css";

export default function LoadingSplash() {
    return (
        <div className="loading-splash">
            <div className="splash-content">
                <div className="splash-logo">🗳️</div>
                <h1>Connecting to Blockchain</h1>
                <div className="loading-bar">
                    <div className="loading-progress"></div>
                </div>
                <p>Establishing secure connection...</p>
            </div>
        </div>
    );
}
