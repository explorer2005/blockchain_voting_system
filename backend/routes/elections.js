const express = require("express");
const router = express.Router();
const Election = require("../models/Election");
const { getContract } = require("../blockchain/provider");

// ─── ADMIN AUTH MIDDLEWARE (WALLET-BASED) ──────────────────────────────────
// For Phase 2, we just verify the header address matches the contract admin
async function adminOnly(req, res, next) {
    const adminAddress = req.headers["admin-address"];
    if (!adminAddress) return res.status(401).json({ error: "Admin address header missing" });

    try {
        const contract = getContract();
        const actualAdmin = await contract.admin();
        if (adminAddress.toLowerCase() !== actualAdmin.toLowerCase()) {
            return res.status(403).json({ error: "Unauthorized: Not an admin wallet" });
        }
        next();
    } catch (err) {
        res.status(500).json({ error: "Failed to verify admin status" });
    }
}

// ─── POST /api/elections (ADMIN) ─────────────────────────────────────────────
// FLOW: 1. Frontend Created On-Chain -> 2. Frontend Sends ID -> 3. Backend Stores
router.post("/", adminOnly, async (req, res) => {
    try {
        const { contractElectionId, title, description } = req.body;
        
        if (contractElectionId === undefined || !title) {
            return res.status(400).json({ error: "contractElectionId and title are required" });
        }

        // Store in MongoDB
        const election = await Election.create({
            contractElectionId,
            title,
            description: description || "",
            status: "UPCOMING"
        });

        res.status(201).json({ 
            message: "Election metadata synced to DB", 
            election 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/elections (PUBLIC) ─────────────────────────────────────────────
router.get("/", async (req, res) => {
    try {
        const elections = await Election.find().sort({ createdAt: -1 });
        res.json(elections);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/elections/:id (PUBLIC) ─────────────────────────────────────────
router.get("/:id", async (req, res) => {
    try {
        const election = await Election.findById(req.params.id);
        if (!election) return res.status(404).json({ error: "Election not found" });

        const contract = getContract();
        const [id, title, started, ended, candidates] = await contract.getElection(election.contractElectionId);

        const formattedCandidates = candidates.map((c, i) => ({
            index: i,
            name: c.name,
            voteCount: Number(c.voteCount)
        }));

        res.json({
            ...election.toObject(),
            votingStarted: started,
            votingEnded: ended,
            candidates: formattedCandidates
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── PATCH /api/elections/:id/status (ADMIN) ─────────────────────────────────
// Sync status from on-chain to DB
router.patch("/:id/status", adminOnly, async (req, res) => {
    try {
        const { status } = req.body;
        const election = await Election.findById(req.params.id);
        if (!election) return res.status(404).json({ error: "Election not found" });

        election.status = status;
        await election.save();

        res.json({ message: "DB Status updated", status: election.status });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
