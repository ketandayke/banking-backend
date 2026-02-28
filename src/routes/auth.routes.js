import { Router } from "express";
import {userLoginController, userRegisterController,userLogoutController} from "../controllers/auth.controllers.js";
import authMiddleware from "../middlewares/auth.middleware.js";
// import userRegisterController from "../controllers/auth.controllers.js";
const router=Router();

router.get("/",(req,res)=>{
     res.send({"this is ketan":"ketan"})
})
/* POST /api/v1/auth/register */
router.route("/register").post(userRegisterController);

router.route("/login").post(userLoginController);

router.route("/logout").post(authMiddleware,userLogoutController);
export default router;