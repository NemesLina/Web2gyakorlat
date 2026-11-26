const mongoose = require("mongoose");

const arSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    sutiid: { type: Number, required: true, index: true },
    ertek: { type: Number, required: true },
    egyseg: { type: String, trim: true, default: "" }
}, { collection: "ar" });

module.exports = mongoose.model("Ar", arSchema);