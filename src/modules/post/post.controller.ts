import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { postService } from "./post.service";
import { IPost, IResponse } from "../../common/interface";
import * as validators from "./post.validation"
import { IFile } from "../../common/types";
import { fileValidation, localFileUpload } from "../../common/utlis/multer";
import { updatePostDto } from "./dto/post.dto";
const router = Router({ caseSensitive: true, strict: true })


router.post("/",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).array("attachments", 3),
        validation: fileValidation.image,
        isRequired:false
    }),
    validation(validators.createPost),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {
            const post = await postService.create(req.validate.body, req.user, req.files as IFile[])
            return { data: post }
        }
    )
)
router.patch("/:postId",
    authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).array("attachments", 3),
        validation: fileValidation.image,
        isRequired:false
    }),
    validation(validators.updatePost),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {
            const post = await postService.update(req.params as updatePostDto['params'],req.validate.body, req.user, req.files as IFile[])
            return { data: post }
        }
    )
)

export default router