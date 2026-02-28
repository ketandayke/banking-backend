import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import jwt from "jsonwebtoken";

async function authSystemUserMiddleware(req,res,next){
    const token=req.cookies?.accessToken||req.headers.authorization?.split(" ")[1];
    console.log("token extracted",token);
    if(!token){
        throw new ApiError(400,"Unauthorized Access");
    }
    const isBlackListed=await TokenBlacklist.findOne({token});
    if(isBlackListed){
        throw new ApiError(400,"Blacklist token !not authorized")
    }
    try{
        const decoded=await jwt.verify(token,process.env.ACCESS_JWT_SECRET);
        console.log("decoded",decoded);
        const user=await User.findById(decoded._id).select("+systemUser");
        console.log("this is user",user);
        if(!user.systemUser){
            throw new ApiError(403,"Forbidden Not authorized");
        }
        req.user=user;
        return next();
    } catch (error) {
        next(error);
    }

}

export default authSystemUserMiddleware;