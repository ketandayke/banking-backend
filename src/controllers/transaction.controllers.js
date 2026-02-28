import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import Account from "../models/account.model.js";
import Transaction from "../models/transaction.model.js";
import Ledger from "../models/ledger.model.js";
import mongoose from "mongoose";
import { emailQueue } from "../queues/email.queue.js";
/**
 * - create transaction controller
 * - POST /api/v1/transaction
 */


const createTransactionController=asyncHandler(async(req,res,next)=>{
    /**
     * -validate req.body fields
     */
    const {fromAccount,toAccount,amount,idempotencyKey}=req.body;
    if(!fromAccount||!toAccount||!amount||amount<0||!idempotencyKey){
        throw new ApiError(400,"All fields are required to complete transaction")
    }

    const senderAccount=await Account.findOne({_id:fromAccount});
    const receiverAccount=await Account.findOne({_id:toAccount});

    if(!senderAccount||!receiverAccount){
        throw new ApiError(400,"Please enter Valid Account Number");
    }
    if (senderAccount.user.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You do not have permission to send money from this account");
    }

    /**
     * - Validate idempotency key
     */
    
    const isTransactionExist=await Transaction.findOne({idempotencyKey:idempotencyKey});
    if(isTransactionExist){
        if(isTransactionExist.status==="COMPLETED"){
            return res.status(200)
                      .json(new ApiResponse(200,{isTransactionExist},"Transaction already processed"))
        }
        if(isTransactionExist.status==="PENDING"){
            return res.status(204)
                       .json(new ApiResponse(204,{isTransactionExist},"Transaction is pending"))
        }
        if(isTransactionExist.status==="FAILED"){
            return res.status(400)
                       .json(new ApiResponse(404,{},"Transaction Failed !please try again"))
        }
        if(isTransactionExist.status==="REVERSED"){
            return res.status(309)
                      .json(new ApiResponse(309,{},"Transaction is Reversed"));
        }
    }

    /**
     * - Validate account status-active,frozen,closed
     */
    if(senderAccount.status!=="ACTIVE"||receiverAccount.status!=="ACTIVE"){
         throw new ApiError(400,"Account is not Active")
    }

    /**
     * - Derive Account balance to validate account balance
     */
    const senderAccountBalance=await senderAccount.getBalance();
    if(senderAccountBalance<amount){
        throw new ApiError(400,"Insufficient Balance to transfer amount")
    }

    /**
     * - Start mongodb session (completes all steps or none)
     * - Start new transaction(PENDING)
     * - Make Debit Ledger Entry
     * - Make Credit Ledger Entry
     * - Mark transaction completed
     * - Commit transaction and end MongoDb session 
     */

    const session=await mongoose.startSession();
    try {
        session.startTransaction();
        const [transaction]=await Transaction.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status:"PENDING"
        }],{session});

        const debitLedgerEntry=await Ledger.create([{
            account:fromAccount,
            amount,
            transaction:transaction._id,
            type:"DEBIT",
        }],{session});
        
        await new Promise((resolve)=>setTimeout(resolve,15*1000));
        const creditLedgerEntry=await Ledger.create([{
            account:toAccount,
            amount,
            transaction:transaction._id,
            type:"CREDIT"

        }],{session});

        transaction.status="COMPLETED";
        await transaction.save({session})
        await session.commitTransaction();

    /**
     * - send transaction completion email
     */
    
        emailQueue.add("transactionSuccess",{
            email:req.user.email,
            name:req.user.fullName,
            amount,
            toAccount
        });

    return res.status(200)
                .json(new ApiResponse(200,transaction,"Amount transferred successfully"))
    } catch (error) {
        // console.log("before abort",error);
        if(session.inTransaction()){
            await session.abortTransaction()
        }
        // console.log("after abort",error);
        // 2. Handle Concurrent/Duplicate Key Write (The 15-second overlap)
        if (error.code === 112|| error.message.includes("WriteConflict")) {
            return res.status(409).json(
                new ApiResponse(409, {}, "Transaction is currently being processed. Please wait.")
            );
        }

        // 3. Handle specific "Please retry" transient errors
        if (error.hasErrorLabel && error.hasErrorLabel('TransientTransactionError')) {
            throw new ApiError(408, "Database is busy, please retry your request.");
        }     
        emailQueue.add("transactionFailure",{
            email:req.user.email,
            name:req.user.fullName,
            amount,
            toAccount
        });
        throw new ApiError(500,error.message||"Internal server error !please try again");
    }
    finally{
        session.endSession();
    }

});
/**
 * - create Initial fund transaction controller
 * - POST /api/v1/transactions/system/initial-fund
 */
const createInitialFundTransactionController=asyncHandler(async(req,res,next)=>{
    const {toAccount,amount,idempotencyKey}=req.body;
    console.log("body",req.body);
    if(!toAccount||!amount||amount<0||!idempotencyKey){
        throw new ApiError(400,"All fields are required");
    }
    const receiverAccount=await Account.findById(toAccount);
    if(!receiverAccount){
        throw new ApiError(403,"Incorrect account number");
    }

    const isExist = await Transaction.findOne({ idempotencyKey });
    if (isExist) {
        return res.status(200).json(new ApiResponse(200, isExist, "Duplicate request"));
    }
    if(receiverAccount.status!=="ACTIVE"){
        throw new ApiError(400,"Account is locked can not process transaction")
    }
    const fromAccount=await Account.findOne({
        user:req.user._id
    });
    if(!fromAccount){
        throw new ApiError(403,"System User account not found")
    }
    const session=await mongoose.startSession();
    try {
        session.startTransaction();
        const [transaction]=await Transaction.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey
        }],{session})
        await Ledger.create([{
            account:fromAccount,
            amount:-amount,
            transaction:transaction._id,
            type:"DEBIT"
        }],{session})
        await Ledger.create([{
            account:toAccount,
            amount:amount,
            transaction:transaction._id,
            type:"CREDIT"
        }],{session})

        transaction.status="COMPLETED";
        await transaction.save({session});
        await session.commitTransaction();
        await emailQueue.add("transactionSuccess",{
            email:req.user.email,
            name:req.user.fullName,
            amount:amount,
            toAccount:toAccount
       });
     
       return res.status(200)
                 .json(new ApiResponse(200,transaction,"Amount transferred successfully"));

    } catch (error) {
        await session.abortTransaction();
        await emailQueue.add("transactionFailure",{
            email:req.user.email,
            name:req.user.fullName,
            amount:amount,
            toAccount:toAccount
        });

    }finally{
        await session.endSession();
    }

})
export {
    createTransactionController,
    createInitialFundTransactionController
}