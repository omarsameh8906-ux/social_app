import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { StorageApproachEnum, TokenTypeEnum } from "../../common/enum";
import { userService } from "./user.service";
import { getIssuer } from "../../common/utlis";
import { fileValidation, localFileUpload } from "../../common/utlis/multer";
import { IFile } from "../../common/types";
import { IResponse, IUser } from "../../common/interface";
import * as validators from "./user.validation"
import { IFriendRequest } from "../../common/interface/friend.request.interface";
import { AcceptFriendRequestDto } from "./dto/user.dto";
const router = Router({ caseSensitive: true, strict: true })

router.get("/", authentication(), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        return { data: req.user }
    }
))
router.patch("/profile-image",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({ storageApproach: StorageApproachEnum.DISK }).single("attachment"),
        validation: fileValidation.image,
        customPath: "User",
    }),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
            const account = await userService.profileImage(req.file as IFile, req.user)
            return { data: account }
        }
    ))
router.patch("/profile-cover-image",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({ storageApproach: StorageApproachEnum.DISK }).array("attachments", 3),
        validation: fileValidation.image,
        customPath: "User",
    }),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
            const account = await userService.profileCoverImages(req.files as IFile[], req.user)
            return { data: account }
        }
    ))
router.post("/rotate-token", authentication(TokenTypeEnum.REFRESH), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {
        const data = await userService.rotateToken(req.payload, req.user, getIssuer(req))
        return data
    }
))
router.post("/logout", authentication(), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {
        const data = await userService.logout(req.payload, req.user, req.body)
        return data
    }
))
router.post("/send-friend-request",
    authentication(),
    validation(validators.sendFriendRequest),
    responseFormatter(
        async (req: Request, res: Response , next: NextFunction):Promise<IResponse<IFriendRequest>> => {
            const request = await userService.sendFriendRequest(req.body, req.user)
            return {data:request}
        }
    )
)
router.patch("/accept-friend-request/:friendRequestId",
    authentication(),
    validation(validators.acceptFriendRequest),
    responseFormatter(
        async (req: Request, res: Response , next: NextFunction):Promise<IResponse<IFriendRequest>> => {
            const request = await userService.acceptFriendRequest(req.params as AcceptFriendRequestDto, req.user)
            return {data:request}
        }
    )
)
router.patch("/cancel-friend-request/:friendRequestId",
    authentication(),
    validation(validators.acceptFriendRequest),
    responseFormatter(
        async (req: Request, res: Response , next: NextFunction):Promise<IResponse<IFriendRequest>> => {
            const request = await userService.cancelFriendRequest(req.params as AcceptFriendRequestDto, req.user)
            return {data:request}
        }
    )
)
export default router