import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js"
import asyncHandler from "../utils/asyncHandler.js"
import Account from "../models/account.model.js";
import logger from "../utils/logger.js";
import { getCachedBalance, getUserCachedAccounts, invalidateUserCachedAccounts, setCachedBalance, setUserCachedAccounts } from "../services/cache.service.js";

/**
 * - account create controller
 * - POST /api/v1/accounts/create
 */
const accountCreateController=asyncHandler(async(req,res,next)=>{
     const user=req.user;
     logger.info({userId:user._id},"Account creation request received");
     const account=await Account.create({
        user:user._id
     });
     logger.info({userId:user._id},"Account created successfully");
     await invalidateUserCachedAccounts(user._id);
     logger.info({userId:user._id},"Cached Accounts Invalided ");
     return res.status(201)
               .json(new ApiResponse(201,account,"Account created successfully"))

});

/**
 * - get all accounts controller
 * - GET /api/v1/accounts/create
 */
const getAllAccountsController=asyncHandler(async(req,res,next)=>{
        logger.info({userId:req.user._id},"All accounts fetching request received");
        const cachedAccounts=await getUserCachedAccounts(req.user._id);
        logger.info({userId:req.user._id,accounts:cachedAccounts},"Cached accounts")
        if(cachedAccounts!==null){
            logger.info({userId:req.user._id,source:"Cache"},"All accounts fetched");
            return res.status(200)
                  .json(new ApiResponse(200,cachedAccounts,"Accounts fetched successfully"));
        }
        const accounts=await Account.find({user:req.user._id});
        logger.info({userId:req.user._id,source:"MongoDB"},"All accounts fetched");
        setUserCachedAccounts(req.user._id,accounts);
        return res.status(200)
                  .json(new ApiResponse(200,accounts,"Accounts fetched successfully"));
})

/**
 * - get account balance controller
 * - GET /api/v1/accounts/balance/:accountId
 */

const getAccountBalanceController=asyncHandler(async(req,res,next)=>{
    const accountId=req.params.accountId;
    logger.info({accId:accountId},"Account Balance fetching request received");
    // check for that account belongs to user or not
    const account=await Account.findOne({
        _id:accountId,
        user:req.user._id
    });
    logger.info({accId:accountId},"Account fetched successfully");
    if(!account){
        logger.error({accId:accountId},"Unauthorized account access attempt");
        throw new ApiError(403,"Unauthorized access")
    }
    const cachedBalance=await getCachedBalance(accountId);
    if(cachedBalance!==null){
        logger.info({accId:accountId,source:"Cache"},"Account Balance fetched")
        return res.status(200)
        .json(new ApiResponse(200,{accountId,cachedBalance},"Account balance fetched successfully"));
    }
    const balance=await account.getBalance();
    logger.info({accId:accountId,source:"MongoDB"},"Account Balance fetched successfully");
    await setCachedBalance(accountId,balance);
    return res.status(200)
              .json(new ApiResponse(200,{accountId,balance},"Account balance fetched successfully"));

});



export {
    accountCreateController,
    getAllAccountsController,
    getAccountBalanceController
}