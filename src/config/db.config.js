import mongoose from "mongoose";

async function ConnectDB(){
    const connectionInstance=await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connection instance of DB ${connectionInstance.connection.host}`);
}

export default ConnectDB;