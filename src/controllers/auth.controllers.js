import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.model.js";
import { emailQueue } from "../queues/email.queue.js";
import TokenBlacklist from "../models/tokenBlacklist.model.js";
/**
 * - user register controller
 * - POST /api/v1/auth/register
 */

 const userRegisterController=asyncHandler(async(req,res,next)=>{
    console.log("req boyd",req.body);
    const {email,password,fullName}=req.body;
    if(![email,password,fullName].every((item)=>typeof(item)==="string"&&item.trim())){
        throw new ApiError(403,"All fields are required");
    }
    const isExist=await User.findOne({email:email});
    // console.log("is exist",isExist)
    if(isExist){
        throw new ApiError(403,"User already exist with email");
    }
    // console.log("is exist",isExist)
    const user=await User.create({
        email,
        password,
        fullName
    });
    
    if(!user){
        throw new ApiError(500,"Internal server error");
    }
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.systemUser;
    await emailQueue.add("registrationEmail",{
        email:user.email,
        fullName:user.fullName
    })
    res .status(200)
        .json(new ApiResponse(200, userResponse, "User fetched successfully"));
});

/**
 * - user login controller
 * - POST /api/v1/auth/login
 */
const userLoginController=asyncHandler(async(req,res,next)=>{
     const {email,password}=req.body;
     console.log("req body",req.body);
     if(!email||!password){
        throw new ApiError(400,"All fields are required");
     }
     const existedUser=await User.findOne({email:email}).select("+password");
     console.log("existed user",existedUser);
     if(!existedUser||!(await existedUser.comparePassword(password))){
        throw new ApiError(401,"Something went wrong");
     }
     console.log("existed",existedUser)
     const accessToken=existedUser.generateAccessToken();
     const refreshToken=existedUser.generateRefreshToken();
     console.log("access and refresh",accessToken,refreshToken)
     existedUser.refreshToken=refreshToken;
     await existedUser.save({ validateBeforeSave: false });
     if(!accessToken||!refreshToken){
        throw new ApiError(500,"Internal server error !unable to generate access tokens");
     }

     const isProduction=process.env.NODE_ENV==="production"
     const cookieOptions={
        "httpOnly":true,
        "isSecure":isProduction==="production",
        "sameSite":"None",
        "maxAge":7*24*60*60*1000
     }
     const userResponse=existedUser.toObject();
     delete userResponse.password;
     console.log("usr res",userResponse)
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

    if(accessToken){
        await TokenBlacklist.create({
            token:accessToken
        });
    }
    
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{"refreshToken":undefined}
        },
        {new:true}
    );

    const cookieOptions={
        httpOnly:true,
        secure:process.env.NODE_ENV==="production"
    }
    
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