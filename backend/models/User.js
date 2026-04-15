const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    walletAddress: { type: String, required: true, unique: true, lowercase: true },
    name:          { type: String, required: true },
    isAdmin:       { type: Boolean, default: false },
    registeredAt:  { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", UserSchema);
