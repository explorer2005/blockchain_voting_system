const mongoose = require("mongoose");

const MONGO_URI = "mongodb://127.0.0.1:27017/election_platform";

async function clearDB() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB...");

        const collections = ["elections", "candidates", "suggestions", "votes"];
        
        for (const collName of collections) {
            try {
                await mongoose.connection.db.dropCollection(collName);
                console.log(`Dropped collection: ${collName}`);
            } catch (e) {
                console.log(`Collection ${collName} did not exist or already dropped.`);
            }
        }

        console.log("✅ Database cleared successfully for fresh contract lifecycle.");
        process.exit(0);
    } catch (err) {
        console.error("Error clearing DB:", err);
        process.exit(1);
    }
}

clearDB();
