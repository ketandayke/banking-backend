import {app} from './src/app.js'
import ConnectDB from './src/config/db.config.js';
import path from "path";
import dotenv from "dotenv";

dotenv.config({
  path: path.resolve(process.cwd(), ".env")
});
const PORT=process.env.PORT;

ConnectDB()
.then(()=>{
    app.listen(PORT,()=>{
        console.log(`server is live on localhost://localhost:${PORT}`);
    })
})
.catch((error)=>{
    console.error(`Error in connecting to Database ${error}`);
    process.exit(1);
})
