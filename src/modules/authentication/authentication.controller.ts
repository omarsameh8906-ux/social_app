import { Router , Request , Response , NextFunction } from "express";
import authenticationService from "./authentication.service";
import { responseFormatter } from "../../middleware";
import { IResponse, IUser } from "../../common/interface";
import { validation } from "../../middleware/validation.middleware";
import * as validators from "./authentication.validation"
import { getIssuer } from "../../common/utlis";
import { ILoginResponse } from "./entities/authentication.entities";
const router = Router({strict:true , caseSensitive:true});

router.post("/signup-with-gmail", 
    responseFormatter(
        async (req:Request , res:Response, next:NextFunction):Promise<IResponse<ILoginResponse>> => {
    const {data , status} = await authenticationService.signupWithGmail(req.body , getIssuer(req)) 
    return { data , status:201}
}))

router.post("/signup", 
    validation(validators.signup),
    responseFormatter(
        async (req:Request , res:Response, next:NextFunction):Promise<IResponse<IUser>> => {
    const data = await authenticationService.signup(req.validate.body) 
    return { data , status:201}
}))

router.post("/confirm-email", 
    validation(validators.confirmEmail),
    responseFormatter(
        async (req:Request , res:Response, next:NextFunction) => {
    await authenticationService.confirmEmail(req.body)
}))
router.post("/resend-confirm-email", 
    validation(validators.ResendConfirmEmail),
    responseFormatter(
        async (req:Request , res:Response, next:NextFunction) => {
    await authenticationService.resendConfirmEmail(req.body)
}))
router.post("/login", 
    validation(validators.login),
    responseFormatter(
        async (req:Request , res:Response, next:NextFunction):Promise<IResponse<ILoginResponse>>=> {
    const data = await authenticationService.login(req.validate.body , getIssuer(req)) 
    return {data , status:201}
}))
export default router