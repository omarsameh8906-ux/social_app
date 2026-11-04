import express from "express"
import { globalErrorHandling } from "./middleware";
import { authenticationController } from "./modules/authentication";
import { PORT } from "./config";
import { bootsrabDB } from "./DB/connection.db";
const app:express.Application = express()
app.use(express.json());

 bootsrabDB(app,PORT)
app.all("/" ,async (req:express.Request,res:express.Response,next:express.NextFunction):Promise<express.Response>=>{
   return res.status(200).json({message:"Done"})
})

app.use("/auth", authenticationController);
app.use(globalErrorHandling)

app.listen(PORT , ()=>{
    console.log(`server is running on port ${PORT}`);
})