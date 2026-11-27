const express = require("express");
const router = express.Router();
const controller = require("../controllers/mainController");

function isLoggedIn(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    if (req.session) {
        req.session.message = "A funkció használatához jelentkezz be!";
    }
    return res.redirect("/login");
}

function isAdmin(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === "admin") {
        return next();
    }
    if (req.session) {
        req.session.message = "Ehhez a művelethez admin jogosultság szükséges!";
    }
    return res.redirect("/");
}



router.get("/kapcsolat", controller.kapcsolatGet);
router.post("/kapcsolat", controller.kapcsolatPost);
router.get("/uzenetek", isLoggedIn, controller.uzenetekIndex);
router.get("/diagram", controller.diagramIndex);
router.get("/crud", isAdmin, controller.crudIndex);
router.post("/crud/create", isAdmin, controller.crudCreate);
router.post("/crud/update/:id", isAdmin, controller.crudUpdate);
router.post("/crud/delete/:id", isAdmin, controller.crudDelete);
router.get("/adatbazis", controller.adatbazisIndex);
router.get("/register", controller.registerGet);
router.post("/register", controller.registerPost);
router.get("/login", controller.loginGet);
router.post("/login", controller.loginPost);
router.post("/logout", controller.logoutPost);
router.get("/logout", controller.logoutPost);

router.get("/", (req, res) => {
    res.render("index");
});

module.exports = router;