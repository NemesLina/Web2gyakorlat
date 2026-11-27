const mongoose = require("mongoose");

const uzenetSchema = new mongoose.Schema({
    nev: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 80
    },
    email: {
        type: String,
        required: false,
        trim: true,
        lowercase: true,
        maxlength: 120
    },
    targy: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 120
    },
    uzenet: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        maxlength: 2000
    }
}, { timestamps: true }); 

module.exports = mongoose.model("Uzenet", uzenetSchema);