import RedisClient from "ioredis";

const redisClient=new RedisClient({
    port:15835,
    host:'redis-15835.crce281.ap-south-1-3.ec2.cloud.redislabs.com',
    password:'KraPPWyagAEo8qHZZu4okRkS0Ix2ueDr',
    maxRetriesPerRequest:null
})

redisClient.on("connect",()=>{
    console.log("Redis connected");
})
redisClient.on("error",(error)=>{
    console.error(`Redis connection error ${error}`);
})
export default redisClient
