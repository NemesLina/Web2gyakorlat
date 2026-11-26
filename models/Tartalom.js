const mongoose = require("mongoose");

const tartalomSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    sutiid: { type: Number, required: true, index: true },
    mentes: { type: String, required: true, trim: true }
}, { collection: "tartalom" });

module.exports = mongoose.model("Tartalom", tartalomSchema);