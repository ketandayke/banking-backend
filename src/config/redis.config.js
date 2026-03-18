import RedisClient from "ioredis";
import logger from "../utils/logger.js";
const redisClient=new RedisClient({
    port:15835,
    host:'redis-15835.crce281.ap-south-1-3.ec2.cloud.redislabs.com',
    password:'KraPPWyagAEo8qHZZu4okRkS0Ix2ueDr',
    maxRetriesPerRequest:null
})

redisClient.on("connect",()=>{
    logger.info("Redis connected successfully");
})
redisClient.on("error",(error)=>{
    logger.info({error},"Redis connection error");
})
export default redisClient
