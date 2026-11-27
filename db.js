const mongoose = require("mongoose");

async function connectDB() {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        console.error("Hiányzik a MONGO_URI a .env fájlból!");
        process.exit(1);
    }

    try {
        await mongoose.connect(uri);
        console.log("Sikeres kapcsolódás a MongoDB Atlas-hoz.");
    } catch (err) {
        console.error("MongoDB kapcsolódási hiba:", err);
        process.exit(1);
    }
}

module.exports = connectDB;