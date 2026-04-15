const express = require("express");
const router = express.Router();
const Election = require("../models/Election");
const { getContract } = require("../blockchain/provider");

// ─── POST /api/vote (VOTER) ──────────────────────────────────────────────────
// NOTE: This is a TEMPORARY endpoint for Phase 2.
// In Phase 3, voting will move to the Frontend (MetaMask) for full decentralization.
router.post("/", async (req, res) => {
    try {
        const { electionId, candidateIndex } = req.body;
        if (electionId === undefined || candidateIndex === undefined) {
            return res.status(400).json({ error: "electionId and candidateIndex are required" });
        }

        const election = await Election.findById(electionId);
        if (!election) return res.status(404).json({ error: "Election not found" });

        if (election.status !== "ACTIVE") {
            return res.status(400).json({ error: "Voting is not currently active for this election" });
        }

        const contract = getContract();

        // 1. Check if already voted (on-chain)
        // Note: Contract mapping is hasVoted[electionId][voterAddress]
        // Since the backend signs the transaction, the backend address is the 'voter' here.
        // For pure decentralized voting, the user will sign via MetaMask in Phase 3.
        const alreadyVoted = await contract.hasVoted(election.contractElectionId, await contract.admin()); 
        // TEMPORARY: Checking admin wallet as proxy voter for testing
        // In reality, this route is for prototyping the contract logic.

        console.log(`Casting vote for candidate ${candidateIndex} in election ${election.contractElectionId}...`);
        const tx = await contract.vote(election.contractElectionId, candidateIndex);
        await tx.wait();

        res.json({ message: "Vote casted successfully on the blockchain!" });
    } catch (err) {
        const msg = err.reason || err.shortMessage || err.message;
        console.log("POST /vote Error:", msg);
        res.status(400).json({ error: msg });
    }
});

module.exports = router;
