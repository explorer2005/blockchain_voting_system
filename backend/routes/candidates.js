const express = require("express");
const router = express.Router();
const Candidate = require("../models/Candidate");
const Election = require("../models/Election");
const { getContract } = require("../blockchain/provider");

// ─── ADMIN AUTH MIDDLEWARE (WALLET-BASED) ──────────────────────────────────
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

// ─── POST /api/candidates/register (PUBLIC) ─────────────────────────────────
// Register a candidate application in the Database
router.post("/register", async (req, res) => {
    try {
        const { electionId, name, manifesto, walletAddress } = req.body;
        if (!electionId || !name || !walletAddress) {
            return res.status(400).json({ error: "electionId, name, and walletAddress are required" });
        }

        const election = await Election.findById(electionId);
        if (!election) return res.status(404).json({ error: "Election not found" });

        if (election.status !== "UPCOMING") {
            return res.status(400).json({ error: "Cannot register: Election is already active or ended" });
        }

        const candidate = await Candidate.create({
            electionId,
            name,
            manifesto,
            walletAddress: walletAddress.toLowerCase(),
            isApproved: false
        });

        res.status(201).json({ 
            message: "Application submitted. Awaiting admin approval.", 
            candidate 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── PATCH /api/candidates/:id/approve (ADMIN) ──────────────────────────────
// Phase 1: Approve in DB (Metadata level)
router.patch("/:id/approve", adminOnly, async (req, res) => {
    try {
        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) return res.status(404).json({ error: "Candidate not found" });

        candidate.isApproved = true;
        await candidate.save();

        res.json({ message: "Candidate approved in DB", candidate });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── PATCH /api/candidates/:id/sync (ADMIN) ─────────────────────────────────
// Phase 2: Sync on-chain index after frontend transaction
router.patch("/:id/sync", adminOnly, async (req, res) => {
    try {
        const { candidateIndex } = req.body;
        if (candidateIndex === undefined) return res.status(400).json({ error: "candidateIndex is required" });

        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) return res.status(404).json({ error: "Candidate not found" });

        candidate.candidateIndex = candidateIndex;
        await candidate.save();

        res.json({ message: "Candidate on-chain state synced", candidate });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/candidates/:electionId (PUBLIC) ───────────────────────────────
router.get("/:electionId", async (req, res) => {
    try {
        const candidates = await Candidate.find({ electionId: req.params.electionId })
            .sort({ registeredAt: 1 });
        res.json(candidates);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
