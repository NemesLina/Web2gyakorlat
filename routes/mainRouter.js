router.get("/kapcsolat", controller.kapcsolatGet);
router.post("/kapcsolat", controller.kapcsolatPost);
router.get("/uzenetek", isLoggedIn, controller.uzenetekIndex);
router.get("/diagram", controller.diagramIndex);
router.get("/crud", isAdmin, controller.crudIndex);
router.post("/crud/create", isAdmin, controller.crudCreate);
router.post("/crud/update/:id", isAdmin, controller.crudUpdate);
router.post("/crud/delete/:id", isAdmin, controller.crudDelete);