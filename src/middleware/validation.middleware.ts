import { NextFunction, Request, Response } from "express"
import { languageEnum } from "../common/enum"
import { BadRequestException } from "../common/exception"
import { ZodType } from "zod"


type validationSchemaType = (lang: languageEnum) => ZodType

export const validation = (schema: validationSchemaType) => {
    return (req: Request, res: Response, next: NextFunction): void => {


        const language = Number(req.headers['accept-language'] ?? languageEnum.EN)
        const validationResult = schema(language).safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
            files: req.files,
            file: req.file
        })
        if (!validationResult.success) {
            throw new BadRequestException("Validation Error", validationResult.error.issues)
        }
        req.validate = validationResult.data
        next()
    }
}