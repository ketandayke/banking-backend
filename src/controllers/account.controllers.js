import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js"
import asyncHandler from "../utils/asyncHandler.js"
import Account from "../models/account.model.js";

/**
 * - account create controller
 * - POST /api/v1/accounts/create
 */
const accountCreateController=asyncHandler(async(req,res,next)=>{
     const user=req.user;
     console.log("user",user);
     const account=await Account.create({
        user:user._id
     });

     return res.status(201)
               .json(new ApiResponse(201,account,"Account created successfully"))

});

/**
 * - get all accounts controller
 * - GET /api/v1/accounts/create
 */
const getAllAccountsController=asyncHandler(async(req,res,next)=>{
        const accounts=await Account.find({user:req.user._id});

        return res.status(200)
                  .json(new ApiResponse(200,accounts,"Accounts fetched successfully"));
})

/**
 * - get account balance controller
 * - GET /api/v1/accounts/balance/:accountId
 */

const getAccountBalanceController=asyncHandler(async(req,res,next)=>{
    const accountId=req.params.accountId;
    console.log("req params",req.params.accountId);
    // check for that account belongs to user or not
    const account=await Account.findOne({
        _id:accountId,
        user:req.user._id
    });
    console.log("this is account fetched ",account);
    if(!account){
        throw new ApiError(403,"Unauthorized access")
    }

    const balance=await account.getBalance();
    console.log(`this is account balance of account ${accountId} and balance: ${balance}`);

    return res.status(200)
              .json(new ApiResponse(200,{accountId,balance},"Account balance fetched successfully"));

});



export {
    accountCreateController,
    getAllAccountsController,
    getAccountBalanceController
}