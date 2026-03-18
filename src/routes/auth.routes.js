import { Router } from "express";
import {userLoginController, userRegisterController,userLogoutController} from "../controllers/auth.controllers.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import {registerSchema,loginSchema} from "../validators/user.validator.js"
import { authLimiter } from "../config/rateLimiter.js";
// import userRegisterController from "../controllers/auth.controllers.js";
const router=Router();

router.get("/",(req,res)=>{
     res.send({"this is ketan":"ketan"})
})
/* POST /api/v1/auth/register */
router.route("/register").post(validate(registerSchema),userRegisterController);

router.route("/login").post(authLimiter,validate(loginSchema),userLoginController);

router.route("/logout").post(authMiddleware,userLogoutController);
export default router;