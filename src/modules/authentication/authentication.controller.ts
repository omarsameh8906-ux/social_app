import { Router , Request , Response , NextFunction } from "express";
import authenticationService from "./authentication.service";
import { responseFormatter } from "../../middleware";
import { IResponse, IUser } from "../../common/interface";
import { validation } from "../../middleware/validation.middleware";
import * as validators from "./authentication.validation"
const router = Router({strict:true , caseSensitive:true});

router.post("/signup", 
    validation(validators.signup),
    responseFormatter(
        async (req:Request , res:Response, next:NextFunction):Promise<IResponse> => {
    const data = await authenticationService.signup(req.validate.body) 
    return { status:201,message:true , data}
}
)
)


export default router