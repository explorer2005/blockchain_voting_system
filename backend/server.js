require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/users",       require("./routes/users"));
app.use("/api/elections",   require("./routes/elections"));
app.use("/api/candidates",  require("./routes/candidates"));
app.use("/api/vote",        require("./routes/vote"));
app.use("/api/results",     require("./routes/results"));
app.use("/api/suggestions", require("./routes/suggestions"));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => res.json({ status: "✅ Multi-Election Platform API Running" }));

// ─── MongoDB Connection ───────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/election_platform";

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB connected successfully to", MONGO_URI);
        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
    })
    .catch(err => {
        console.error("❌ MongoDB connection failed:", err.message);
        process.exit(1);
    });