import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.model.js";
import { emailQueue } from "../queues/email.queue.js";
import TokenBlacklist from "../models/tokenBlacklist.model.js";
import logger from "../utils/logger.js";
/**
 * - user register controller
 * - POST /api/v1/auth/register
 */

 const userRegisterController=asyncHandler(async(req,res,next)=>{
    const {email,password,fullName}=req.body;
    logger.info({email},"Registration request receiver");
    if(![email,password,fullName].every((item)=>typeof(item)==="string"&&item.trim())){
        throw new ApiError(403,"All fields are required");
    }
    const isExist=await User.findOne({email:email});
    if(isExist){
        logger.warn({email,userId:isExist._id},"User already exist")
        throw new ApiError(403,"User already exist with email");
    }
    const user=await User.create({
        email,
        password,
        fullName
    });
    
    if(!user){
        throw new ApiError(500,"Internal server error");
    }
    logger.info({email,userId:user._id},"User registered successfully")
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.systemUser;
    await emailQueue.add(
        "registrationEmail",
        {
        email:user.email,
        fullName:user.fullName
        },
        {
         attempts:3,
         backoff:{
            type:"exponential",
            delay:5000 // wait 5s,10s,20s
         },
         removeOnComplete:true
        }
    )
    logger.info({email},"Registration success email queued")
    res .status(200)
        .json(new ApiResponse(200, userResponse, "User fetched successfully"));
});

/**
 * - user login controller
 * - POST /api/v1/auth/login
 */
const userLoginController=asyncHandler(async(req,res,next)=>{
     const {email,password}=req.body;
     logger.info({email,ip:req.ip},"Login request received");
     if(!email||!password){
        throw new ApiError(400,"All fields are required");
     }
     const existedUser=await User.findOne({email:email}).select("+password");

     if(!existedUser||!(await existedUser.comparePassword(password))){
        logger.warn({email},"User does not exist or Wrong password")
        throw new ApiError(401,"Something went wrong");
     }
     const accessToken=existedUser.generateAccessToken();
     const refreshToken=existedUser.generateRefreshToken();
     if(!accessToken||!refreshToken){
        logger.error({email},"Tokens generation failed");
        throw new ApiError(500,"Internal server error !unable to generate access tokens");
     }
     existedUser.refreshToken=refreshToken;
     await existedUser.save({ validateBeforeSave: false });
     
     const isProduction=process.env.NODE_ENV==="production"
     const cookieOptions={
        "httpOnly":true,
        "isSecure":isProduction==="production",
        "sameSite":"None",
        "maxAge":7*24*60*60*1000
     }
     logger.info({email},"User logged in");
     const userResponse=existedUser.toObject();
     delete userResponse.password;
     return res
          .status(200)
          .cookie("accessToken",accessToken,cookieOptions)
          .cookie("refreshToken",refreshToken,cookieOptions)
          .json(new ApiResponse(200,userResponse,"User logged in successfully"))
})

/**
 * - user logout controller
 * - POST /api/v1/auth/logout
 */

const userLogoutController=asyncHandler(async(req,res,next)=>{
    const accessToken=req.cookies?.accessToken||req.headers?.authorization.split(" ")[1];
    logger.info({userId:req.user._id},"User logout request received")
    if(accessToken){
        await TokenBlacklist.create({
            token:accessToken
        });
    }
    
    logger.info({userId:req.user._id},"User access token blocked")
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{"refreshToken":undefined}
        },
        {new:true}
    );
    logger.info({userId:req.user._id},"User refresh token reseted")

    const cookieOptions={
        httpOnly:true,
        secure:process.env.NODE_ENV==="production"
    }
    logger.info({userId:req.user._id},"User logged out successfully")
    return res.status(200)
              .clearCookie("accessToken",cookieOptions)
              .clearCookie("refreshToken",cookieOptions)
              .json( new ApiResponse(200,{},"User logged out successfully" ));
})

export{
    userRegisterController,
    userLoginController,
    userLogoutController
}