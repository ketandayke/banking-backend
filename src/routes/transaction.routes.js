import {Router} from "express"
import authMiddleware from "../middlewares/auth.middleware.js";
import { createTransactionController, createInitialFundTransactionController } from "../controllers/transaction.controllers.js";
import authSystemUserMiddleware from "../middlewares/authSystemUser.middleware.js";

const router=Router();

router.route("/").post(authMiddleware,createTransactionController);

router.route("/system/initial-funds").post(authSystemUserMiddleware,createInitialFundTransactionController)
export default router;