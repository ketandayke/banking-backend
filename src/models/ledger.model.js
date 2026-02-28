import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
const LedgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"Legder entry is assciated with account"],
        immutable:true
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Transaction",
        immutable:true
    },
    amount:{
        type:Number,
        required:[true,"amount is required for ledger entry"],
        immutable:true
    },
    type:{
        type:String,
        enum:{
            values:["DEBIT","CREDIT"],
            message:"type of transaction debit or credit"
        },
        immutable:true
    },

},{timestamps:true});

async function preventLedgerModification(){
    throw new ApiError(401,"Restricted operation cannot modify ledger")
}

LedgerSchema.pre("updateOne",preventLedgerModification);
LedgerSchema.pre("updateMany",preventLedgerModification);
LedgerSchema.pre("findOneAndUpdate",preventLedgerModification);
LedgerSchema.pre("deleteOne",preventLedgerModification);
LedgerSchema.pre("deleteMany",preventLedgerModification);
LedgerSchema.pre("findOneAndDelete",preventLedgerModification);
LedgerSchema.pre("replaceOne",preventLedgerModification)
LedgerSchema.pre("findOneAndReplace",preventLedgerModification);



const Ledger = mongoose.model("Ledger",LedgerSchema);
export default Ledger;