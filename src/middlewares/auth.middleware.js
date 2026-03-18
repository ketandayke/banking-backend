import  ApiError from "../utils/ApiError.js"
import User from "../models/user.model.js"
import jwt from "jsonwebtoken"
import TokenBlacklist from "../models/tokenBlacklist.model.js";
async function authMiddleware(req,res,next){
    // get access token from cookies or headers
    const token=req.cookies?.accessToken||req.headers.authorization?.split(" ")[1];
    if(!token){
       throw new ApiError(401,"Unauthorized access")
    }
    const isBlackListed=await TokenBlacklist.findOne({token});
    if(isBlackListed){
        throw new ApiError(400,"Blacklist token !not authorized")
    }
    try {
        const decoded=await jwt.verify(token,process.env.ACCESS_JWT_SECRET)
        const user=await User.findById(decoded._id);
        // console.log(`user loggedin successfully ${user}`);
        req.user=user;
        return next();
    } catch (error) {
        next(error);
    }
}

export default authMiddleware;