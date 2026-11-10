import { NextFunction, Request, RequestHandler, Response } from "express"
import { processFile, processMulterUpload } from "../common/utlis/multer/local.multer"

export const uploadMiddleware = ({ isRequired = true, customPath = "general", multerMiddleware, validation = [] }:{ isRequired?:boolean, customPath:string , multerMiddleware:RequestHandler, validation:string[] }) => {
    return async (req: Request, res: Response, next: NextFunction) => {


        multerMiddleware(req, res, async (error?:any) => {

            if (error) {
                next(new Error(error.message, { cause: { status: 400 } }))
            
                     return} 

                
                try {

                 await processMulterUpload({req , customPath, validation, isRequired})
                      
                    next()

                } catch (error:any) {

                    next(new Error(error.message, {cause:{status:400}}))

                }
            })
        }
}
