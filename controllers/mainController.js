const Uzenet = require("../models/Uzenet");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


exports.kapcsolatGet = (req, res) => {
    res.render("kapcsolat", {
        errors: [],
        success: req.session.contactSuccess || "",
        formData: { nev: "", email: "", targy: "", uzenet: "" }
    });
    req.session.contactSuccess = "";
};


exports.kapcsolatPost = async (req, res) => {
    const nev = (req.body.nev || "").trim();
    const email = (req.body.email || "").trim();
    const targy = (req.body.targy || "").trim();
    const uzenet = (req.body.uzenet || "").trim();

    const errors = [];

    if (!nev || nev.length < 2 || nev.length > 80) {
        errors.push("A név megadása kötelező (legalább 2, legfeljebb 80 karakter).");
    }
    if (!email || !emailRegex.test(email) || email.length > 120) {
        errors.push("Kérlek, adj meg egy érvényes e-mail címet!");
    }
    if (!targy || targy.length < 3 || targy.length > 120) {
        errors.push("A tárgy megadása kötelező (legalább 3, legfeljebb 120 karakter).");
    }
    if (!uzenet || uzenet.length < 5 || uzenet.length > 2000) {
        errors.push("Az üzenet szövege legalább 5 karakter legyen.");
    }

    if (errors.length > 0) {
        return res.status(400).render("kapcsolat", {
            errors,
            success: "",
            formData: { nev, email, targy, uzenet }
        });
    }

    try {
        await Uzenet.create({ nev, email, targy, uzenet });
        req.session.contactSuccess = "Köszönjük! Az üzenetedet sikeresen elmentettük.";
        res.redirect("/kapcsolat");
    } catch (err) {
        console.error("Üzenet mentési hiba:", err);
        res.status(500).render("kapcsolat", {
            errors: ["Váratlan hiba történt az üzenet mentése közben."],
            success: "",
            formData: { nev, email, targy, uzenet }
        });
    }
};


exports.uzenetekIndex = async (req, res) => {
    try {
        const uzenetek = await Uzenet.find().sort({ createdAt: -1 }).lean();
        res.render("uzenetek", { uzenetek });
    } catch (err) {
        console.error("Üzenetek lekérdezési hiba:", err);
        res.status(500).send("Hiba történt az üzenetek betöltésekor.");
    }
};

exports.diagramIndex = async (req, res) => {
    try {
        const [sutik, tartalmak] = await Promise.all([
            Suti.find().lean(),
            Tartalom.find().lean()
        ]);

        
        const tipusCounts = {};
        sutik.forEach(s => {
            const tipus = (s.tipus || "Egyéb").trim();
            tipusCounts[tipus] = (tipusCounts[tipus] || 0) + 1;
        });

        const tipusLabels = Object.keys(tipusCounts);
        const tipusValues = Object.values(tipusCounts);

        
        const mentesCounts = {};
        tartalmak.forEach(t => {
            const mentes = (t.mentes || "Nincs").trim();
            mentesCounts[mentes] = (mentesCounts[mentes] || 0) + 1;
        });

        const mentesLabels = Object.keys(mentesCounts);
        const mentesValues = Object.values(mentesCounts);

        res.render("diagram", {
            tipusLabels,
            tipusValues,
            mentesLabels,
            mentesValues
        });
    } catch (err) {
        console.error("Diagram adatok lekérdezési hiba:", err);
        res.status(500).send("Hiba történt a diagram adatainak betöltésekor.");
    }
};

exports.crudIndex = async (req, res) => {
    try {
        const sutik = await Suti.find().sort({ id: -1 }).lean();
        let editItem = null;

        if (req.query.edit) {
            editItem = await Suti.findOne({ id: Number(req.query.edit) }).lean();
        }

        res.render("crud", {
            sutik,
            editItem,
            crudMessage: req.session.crudMessage || ""
        });
        req.session.crudMessage = "";
    } catch (err) {
        console.error("CRUD lekérdezési hiba:", err);
        res.status(500).send("Hiba történt a CRUD oldal betöltésekor.");
    }
};


exports.crudCreate = async (req, res) => {
    try {
        const nev = (req.body.nev || "").trim();
        const tipus = (req.body.tipus || "").trim();
        const dijazott = req.body.dijazott === "on" ? -1 : 0;

        if (!nev || !tipus) {
            req.session.crudMessage = "A sütemény neve és típusa kötelező!";
            return res.redirect("/crud");
        }

        const lastSuti = await Suti.findOne().sort({ id: -1 }).lean();
        const nextId = lastSuti ? lastSuti.id + 1 : 1;

        await Suti.create({
            id: nextId,
            nev,
            tipus,
            dijazott
        });

        req.session.crudMessage = `Sikeresen hozzáadva: ${nev} (#${nextId})`;
        res.redirect("/crud");
    } catch (err) {
        console.error("CRUD létrehozási hiba:", err);
        req.session.crudMessage = "Hiba történt a létrehozás során.";
        res.redirect("/crud");
    }
};


exports.crudUpdate = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const nev = (req.body.nev || "").trim();
        const tipus = (req.body.tipus || "").trim();
        const dijazott = req.body.dijazott === "on" ? -1 : 0;

        if (!nev || !tipus) {
            req.session.crudMessage = "A név és a típus nem lehet üres!";
            return res.redirect(`/crud?edit=${id}`);
        }

        await Suti.findOneAndUpdate(
            { id },
            { nev, tipus, dijazott }
        );

        req.session.crudMessage = `Sikeresen módosítva: #${id} (${nev})`;
        res.redirect("/crud");
    } catch (err) {
        console.error("CRUD módosítási hiba:", err);
        req.session.crudMessage = "Hiba történt a módosítás során.";
        res.redirect("/crud");
    }
};


exports.crudDelete = async (req, res) => {
    try {
        const id = Number(req.params.id);
        await Suti.findOneAndDelete({ id });

        req.session.crudMessage = `A #${id} azonosítójú sütemény törölve lett.`;
        res.redirect("/crud");
    } catch (err) {
        console.error("CRUD törlési hiba:", err);
        req.session.crudMessage = "Hiba történt a törlés során.";
        res.redirect("/crud");
    }
};