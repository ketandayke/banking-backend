import mongoose, { trusted } from "mongoose";

const tokenBlacklistSchema=new mongoose.Schema({
    token:{
        type:String,
        required:[true,"Token is required to blacklist"],
        unique:true,
    }
},{timestamps:true})

// blacklist token for 3 days and than delete automatically 
tokenBlacklistSchema.index(
    { createdAt: 1 }, 
    { expireAfterSeconds: 3 * 24 * 60 * 60 } 
);
const TokenBlacklist= mongoose.model("TokenBlacklist",tokenBlacklistSchema);

export default TokenBlacklist;
