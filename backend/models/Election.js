const mongoose = require("mongoose");

const ElectionSchema = new mongoose.Schema({
    contractElectionId: { type: Number, required: true, unique: true },
    title:              { type: String, required: true },
    description:        { type: String, default: "" },
    status:             { 
        type: String, 
        enum: ["UPCOMING", "ACTIVE", "ENDED"], 
        default: "UPCOMING" 
    },
    createdAt:          { type: Date, default: Date.now }
});

module.exports = mongoose.model("Election", ElectionSchema);
