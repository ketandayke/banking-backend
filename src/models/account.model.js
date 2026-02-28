import mongoose from "mongoose";
import Ledger from "./ledger.model.js";
const AccountSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Account must associate with user"],
        index:true
    },
    status:{
        type:String,
        enum:{
            values:["ACTIVE","FROZEN","CLOSED"],
            message:"Account status can be Active,Frozen or Closed"
        },
        default:"ACTIVE"
    },
    currency:{
        type:String,
        required:[true,"Account currency is required"],
        default:"INR"
    },
    
},{timestamps:true});

AccountSchema.index({user:1,status:1});

AccountSchema.methods.getBalance=async function(){
    const result=await Ledger.aggregate([
        {
            $match:{account:this._id},
        },
        {
            $group:{
                _id:null,
                totalDebits:{
                    $sum:{
                        $cond:[{$eq:["$type","DEBIT"]},"$amount",0]
                    }
                },
                totalCredits:{
                    $sum:{
                        $cond:[{$eq:["$type","CREDIT"]},"$amount",0]
                    }
                }
            }
        },
        {
            $project:{
                _id:0,
                balance:{$subtract:["$totalCredits","$totalDebits"]}
            }
        }
      ])

      if(result.length==0) return 0;
      return result[0].balance;
}

const Account=mongoose.model("Account",AccountSchema);
export default Account;