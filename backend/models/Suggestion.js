const mongoose = require("mongoose");

const SuggestionSchema = new mongoose.Schema({
    walletAddress: { type: String, required: true, lowercase: true },
    message:       { type: String, required: true },
    submittedAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model("Suggestion", SuggestionSchema);
