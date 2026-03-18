import {Router} from "express"
import authMiddleware from "../middlewares/auth.middleware.js";
import { createTransactionController, createInitialFundTransactionController } from "../controllers/transaction.controllers.js";
import authSystemUserMiddleware from "../middlewares/authSystemUser.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import { transferSchema } from "../validators/transaction.validator.js";
import { transactionLimiter } from "../config/rateLimiter.js";
const router=Router();

router.route("/").post(transactionLimiter,validate(transferSchema),authMiddleware,createTransactionController);

router.route("/system/initial-funds").post(authSystemUserMiddleware,createInitialFundTransactionController)
export default router;