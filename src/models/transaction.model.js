import mongoose from "mongoose"

const TransactionSchema=new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"Sender account is required for transaction"],
        index:true
    },
    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"Receiver account is required for transaction"],
        index:true
    },
    amount:{
        type:Number,
        required:[true,"Amount is required for transaction"],
        min:[0.01,"Minimum amount should be greater than 0"]
    },
    status:{
        type:String,
        enum:{
            values:["COMPLETED","PENDING","FAILED","REVERSED"],
            message:"Transaction status completed,pending,failed or reversed"
        },
        default:"PENDING"
    },
    idempotencyKey:{
        type:String,
        required:[true,"unique Idempotency key is required"],
        unique:true,
        index:true
    }
},{timestamps:true});

const Transaction=mongoose.model("Transaction",TransactionSchema);
export default Transaction;