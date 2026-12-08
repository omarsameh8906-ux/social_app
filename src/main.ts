  import dns from 'node:dns';
  dns.setServers(['8.8.8.8', '1.1.1.1']);
  dns.setDefaultResultOrder('ipv4first');

import express from "express"
import { globalErrorHandling } from "./middleware";
import { authenticationController } from "./modules/authentication";
import { bootsrabDB } from './DB/connection.db';
import { ORIGINS, PORT } from './config';
import { postController, userController } from './modules';
import cors from "cors"
import { cloudService, notificationService} from './common/service';
import {promisify} from 'node:util'
import {pipeline} from 'node:stream'
const s3ResponsePipe = promisify(pipeline)

var corsOptions = {
  origin: function (origin:string , callback:Function){
    if(!ORIGINS.includes(origin)){
      callback(new Error("Unauthorized origin" , {cause:{status:401}}) , ORIGINS)
    }else {
      callback(null , ORIGINS)
    }
  }
}

const app:express.Application = express()
 bootsrabDB(app,PORT) 
app.use(cors() , express.json());
app.use("/assets" ,express.static("./assets"))

 app.get("/uploads/*path" ,async (req:express.Request,res:express.Response,next:express.NextFunction)=>{
  const Key = (req.params.path as string[]).join('/')
  const {download='false', filename=(req.params.path as string[]).pop()} = req.query as {download?:'true'| 'false', filename?:string}
  const {Body} = await cloudService.getAsset({Key})
  res.set("Cross-Origin-Resource-Policy", "Cross-Origin")
  if(download == 'true'){
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`)

  }
   return await s3ResponsePipe(Body as NodeJS.ReadableStream , res)
})

app.all("/" ,async (req:express.Request,res:express.Response,next:express.NextFunction):Promise<express.Response>=>{
   return res.status(200).json({message:"Done"})
})


app.use("/post", postController)
app.use("/auth", authenticationController);
app.use("/user" , userController)
app.use(globalErrorHandling)



