const express = require("express");
const router = express.Router();
const Suggestion = require("../models/Suggestion");

// ─── POST /api/suggestions (PUBLIC) ─────────────────────────────────────────
router.post("/", async (req, res) => {
    try {
        const { walletAddress, message } = req.body;
        if (!message) return res.status(400).json({ error: "Message is required" });

        const suggestion = await Suggestion.create({
            walletAddress: walletAddress || "0x0000000000000000000000000000000000000000",
            message
        });

        res.status(201).json({ message: "Suggestion submitted successfully", suggestion });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/suggestions (ADMIN) ────────────────────────────────────────────
// Note: We use the same admin header auth here
const { getContract } = require("../blockchain/provider");
async function adminOnly(req, res, next) {
    const adminAddress = req.headers["admin-address"];
    if (!adminAddress) return res.status(401).json({ error: "Admin address header missing" });
    try {
        const contract = getContract();
        const actualAdmin = await contract.admin();
        if (adminAddress.toLowerCase() !== actualAdmin.toLowerCase()) return res.status(403).json({ error: "Unauthorized" });
        next();
    } catch (e) { res.status(500).json({ error: "Failed to verify admin" }); }
}

router.get("/", adminOnly, async (req, res) => {
    try {
        const suggestions = await Suggestion.find().sort({ submittedAt: -1 });
        res.json(suggestions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
