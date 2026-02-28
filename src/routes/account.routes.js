import {Router} from "express"
import authMiddleware from "../middlewares/auth.middleware.js";
import { accountCreateController, getAllAccountsController, getAccountBalanceController } from "../controllers/account.controllers.js";
const router=Router();

/**
 * - get all accounts of user
 * - protected route
 * - GET /api/v1/accounts/
 */
router.route("/").get(authMiddleware,getAllAccountsController);

/**
 * - create new account
 * - protected route
 */
router.route("/create").post(authMiddleware,accountCreateController);

/**
 * - get account balance
 * - protected route
 * - GET /api/v1/accounts/balance/:accountId
 */

router.route("/balance/:accountId").get(authMiddleware,getAccountBalanceController);
export default router;