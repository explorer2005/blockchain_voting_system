const express = require("express");
const router = express.Router();
const User = require("../models/User");

// ─── POST /api/users/register (PUBLIC) ──────────────────────────────────────
router.post("/register", async (req, res) => {
    try {
        const { walletAddress, name } = req.body;
        if (!walletAddress || !name) return res.status(400).json({ error: "walletAddress and name are required" });

        const existing = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
        if (existing) return res.status(200).json({ message: "User already registered", user: existing });

        const user = await User.create({ walletAddress: walletAddress.toLowerCase(), name });
        res.status(201).json({ message: "Voter registered successfully", user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/users/me (PUBLIC) ─────────────────────────────────────────────
router.get("/me", async (req, res) => {
    try {
        const { wallet } = req.query;
        if (!wallet) return res.status(400).json({ error: "wallet query param required" });

        const user = await User.findOne({ walletAddress: wallet.toLowerCase() });
        if (!user) return res.status(404).json({ error: "User not registered" });

        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
