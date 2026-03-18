import {rateLimit} from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import redisClient from "./redis.config.js";

const createRedisStore=()=>new RedisStore({
     sendCommand:(...args)=>redisClient.call(...args)
})
const authLimiter=rateLimit({
     windowMs:1*60*1000,
     limit:5,
     store:createRedisStore(),
     standardHeaders:true,
     legacyHeaders:false,
     message:{
          success:false,
          message:"Too much login attempts !please try after minute"
     }
})
const transactionLimiter=rateLimit({
     windowMs:1*60*1000,
     limit:10,
     store:createRedisStore(),
     message:{
          success:false,
          message:"Transaction limit reached!please wait a minute"
     }
})
const generalLimiter= rateLimit({
     windowMs:5*60*1000,
     limit:100,
     store:createRedisStore(),
     message:"You reached api limit please try later"
})

export {authLimiter,transactionLimiter,generalLimiter}