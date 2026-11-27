require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

// Cseréld ki a saját modelljeid elérési útjára, ha más mappában vannak:
const Suti = require("./models/Suti");
const Tartalom = require("./models/Tartalom");
const Ar = require("./models/Ar");

function cleanText(str = "") {
    return str.replace(/[\uFEFF\u200B-\u200D]/g, "").trim();
}

function parseLines(fileName, separator = "\t", hasHeader = true) {
    const filePath = path.join(__dirname, fileName);
    const raw = cleanText(fs.readFileSync(filePath, "utf8"));
    let lines = raw.split(/\r?\n/).filter(line => cleanText(line) !== "");

    if (hasHeader && lines.length > 0) {
        lines = lines.slice(1);
    }

    return lines.map(line => line.split(separator).map(part => cleanText(part)));
}

async function run() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Csatlakozva a MongoDB Atlas-hoz.");

        // 1. SUTI: id	nev	tipus	dijazott
        const sutiRows = parseLines("suti.txt", "\t", true);
        const sutiDocs = sutiRows
            .filter(cols => cols.length >= 3 && cols[0] !== "" && !Number.isNaN(Number(cols[0])) && cols[1] !== "")
            .map(([id, nev, tipus, dijazott]) => ({
                id: Number(id),
                nev,
                tipus,
                dijazott: Number(dijazott) || 0
            }));

        // 2. TARTALOM: igazítsd a tartalom.txt oszlopaihoz
        const tartalomRows = parseLines("tartalom.txt", "\t", true);
        const tartalomDocs = tartalomRows
            .filter(cols => cols.length >= 2 && cols[0] !== "" && !Number.isNaN(Number(cols[0])))
            .map(([id, sutiid, mentes]) => ({
                id: Number(id),
                sutiid: Number(sutiid),
                mentes
            }));

        // 3. AR: igazítsd az ar.txt oszlopaihoz
        const arRows = parseLines("ar.txt", "\t", true);
        const arDocs = arRows
            .filter(cols => cols.length >= 2 && cols[0] !== "" && !Number.isNaN(Number(cols[0])))
            .map(([id, sutiid, ertek, egyseg]) => ({
                id: Number(id),
                sutiid: Number(sutiid),
                ertek: Number(ertek),
                egyseg
            }));

        await Suti.deleteMany({});
        await Tartalom.deleteMany({});
        await Ar.deleteMany({});

        if (sutiDocs.length > 0) await Suti.insertMany(sutiDocs);
        if (tartalomDocs.length > 0) await Tartalom.insertMany(tartalomDocs);
        if (arDocs.length > 0) await Ar.insertMany(arDocs);

        console.log(`Sikeres import! Süti: ${sutiDocs.length}, Tartalom: ${tartalomDocs.length}, Ár: ${arDocs.length}`);
    } catch (err) {
        console.error("Importálási hiba:", err);
    } finally {
        await mongoose.disconnect();
    }
}

run();