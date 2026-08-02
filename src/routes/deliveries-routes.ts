import { Router } from "express";
import { verifyUserAuthorization } from "@/middlewares/verifyUserAuthorization";
import { DeliveriesController } from "@/controllers/deliveries-controller";
import { ensureAuthenticate } from "@/middlewares/ensure-authenticate";
import { DeliveriesStatusController } from "@/controllers/deliveries-status-controller";
const deliveriesRoutes = Router();
const deliveriesStatusController = new DeliveriesStatusController();
const deliveriesController = new DeliveriesController();

deliveriesRoutes.use(ensureAuthenticate, verifyUserAuthorization(["sale"]));
deliveriesRoutes.post("/", deliveriesController.create);
deliveriesRoutes.get("/", deliveriesController.index);

deliveriesRoutes.patch("/:id/status", deliveriesStatusController.update)

export { deliveriesRoutes };
