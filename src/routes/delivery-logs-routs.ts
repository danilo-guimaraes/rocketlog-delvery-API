import { DeliveryLogsController } from "@/controllers/delivery-logs-controllers";
import { ensureAuthenticate } from "@/middlewares/ensure-authenticate";
import { verifyUserAuthorization } from "@/middlewares/verifyUserAuthorization";
import { Router } from "express";


const deliveryLogsRoutes = Router()
const deliveryLogsController = new DeliveryLogsController()

deliveryLogsRoutes.post(
    "/",
    ensureAuthenticate,
    verifyUserAuthorization(["sale"]),
    deliveryLogsController.create
)
deliveryLogsRoutes.get(
    "/:delivery_id/show",
    ensureAuthenticate,
    verifyUserAuthorization(["sale", "customer"]),
    deliveryLogsController.show
    )
export {deliveryLogsRoutes}
