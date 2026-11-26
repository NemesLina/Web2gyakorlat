const mongoose = require("mongoose");

const sutiSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    nev: { type: String, required: true, trim: true },
    tipus: { type: String, required: true, trim: true },
    dijazott: { type: Number, required: true, default: 0 } // -1: díjazott, 0: nem díjazott
}, { collection: "suti" });

module.exports = mongoose.model("Suti", sutiSchema);