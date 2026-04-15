const mongoose = require("mongoose");

const CandidateSchema = new mongoose.Schema({
    electionId:      { type: mongoose.Schema.Types.ObjectId, ref: "Election", required: true },
    name:            { type: String, required: true },
    manifesto:       { type: String, default: "" },
    walletAddress:   { type: String, required: true, lowercase: true },
    isApproved:      { type: Boolean, default: false },
    candidateIndex:  { type: Number }, // Maps to the index in the Contract's candidate array
    registeredAt:    { type: Date, default: Date.now }
});

module.exports = mongoose.model("Candidate", CandidateSchema);
