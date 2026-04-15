const express = require("express");
const router = express.Router();
const Candidate = require("../models/Candidate");
const Election = require("../models/Election");
const { getContract } = require("../blockchain/provider");

// ─── GET /api/results/:id (PUBLIC) ──────────────────────────────────────────
// Merges live on-chain vote counts with MongoDB metadata (manifestos, photos)
router.get("/:id", async (req, res) => {
    try {
        const election = await Election.findById(req.params.id);
        if (!election) return res.status(404).json({ error: "Election not found" });

        const contract = getContract();
        
        // 1. Fetch on-chain data
        // Returns: [id, title, votingStarted, votingEnded, Candidate[] memory candidates]
        const data = await contract.getElection(election.contractElectionId);
        const onChainCandidates = data[4];

        // 2. Fetch DB data for this election
        const dbCandidates = await Candidate.find({ 
            electionId: req.params.id, 
            isApproved: true 
        });

        // 3. Merged Results
        const results = onChainCandidates.map((c, i) => {
            const dbRef = dbCandidates.find(db => db.candidateIndex === i);
            return {
                index: i,
                name: c.name,
                voteCount: Number(c.voteCount),
                manifesto: dbRef ? dbRef.manifesto : "No manifesto provided",
                walletAddress: dbRef ? dbRef.walletAddress : "Unknown"
            };
        });

        // Sort by voteCount descending
        results.sort((a, b) => b.voteCount - a.voteCount);

        res.json({
            electionId: election._id,
            contractElectionId: election.contractElectionId,
            title: election.title,
            status: election.status,
            results
        });
    } catch (err) {
        const msg = err.reason || err.shortMessage || err.message;
        res.status(500).json({ error: msg });
    }
});

module.exports = router;
