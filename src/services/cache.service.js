import redisClient from "../config/redis.config.js";

const getCachedBalance=async(accountId)=>{
     const cacheKey=`balance:${accountId}`;
     const cachedBalance=await redisClient.get(cacheKey);
     if(cachedBalance){
        return Number(cachedBalance)
     }
     return null;
}

const setCachedBalance=async(accountId,balance)=>{
    const cacheKey=`balance:${accountId}`;
    return await redisClient.set(cacheKey,balance,"EX",300);
}

const invalidateCachedBalance=async(accountId)=>{
    const cacheKey=`balance:${accountId}`;
    return redisClient.del(cacheKey);
}

const setUserCachedAccounts=async(userId,accounts)=>{
    const cacheKey=`accounts:${userId}`;
    return await redisClient.set(cacheKey,JSON.stringify(accounts),"EX",300);
}
const getUserCachedAccounts=async(userId)=>{
    const cacheKey=`accounts:${userId}`;
    const cachedAccounts= await redisClient.get(cacheKey);
    return JSON.parse(cachedAccounts);
}

const invalidateUserCachedAccounts=async(userId)=>{
    const cacheKey=`accounts:${userId}`;
    return redisClient.del(cacheKey);
}
export {
    getCachedBalance,
    setCachedBalance,
    invalidateCachedBalance,
    getUserCachedAccounts,
    setUserCachedAccounts,
    invalidateUserCachedAccounts
}