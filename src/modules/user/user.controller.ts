import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware } from "../../middleware";
import { StorageApproachEnum, TokenTypeEnum } from "../../common/enum";
import { userService } from "./user.service";
import { getIssuer } from "../../common/utlis";
import { fileValidation, localFileUpload } from "../../common/utlis/multer";
import { IFile } from "../../common/types";
import { IResponse } from "../../common/interface";
const router = Router({caseSensitive:true , strict:true})

router.get("/", authentication(),responseFormatter( 
    async(req:Request, res:Response, next:NextFunction) => {
    
        return {data:req.user}
}
))
router.patch("/profile-image", 
    authentication(),
    uploadMiddleware({
        multerMiddleware:localFileUpload({storageApproach:StorageApproachEnum.DISK}).single("attachment"),
        validation:fileValidation.image,
        customPath:"User",
    }),
    responseFormatter( 
    async(req:Request, res:Response, next:NextFunction):Promise<IResponse<Record<string ,string>>> => {
    const key = await userService.profileImage(req.file as IFile , req.user)
        return {data:{key}}
}
))
router.post("/rotate-token", authentication(TokenTypeEnum.REFRESH),responseFormatter( 
    async(req:Request, res:Response, next:NextFunction) => {
    const data = await userService.rotateToken(req.payload, req.user , getIssuer(req))
        return data
}
))
router.post("/logout", authentication(),responseFormatter( 
    async(req:Request, res:Response, next:NextFunction) => {
    const data = await userService.logout(req.payload, req.user , req.body)
        return data
}
))
export default router