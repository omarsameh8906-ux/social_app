import { fileTypeFromBuffer } from "file-type"
import multer from "multer"
import { randomUUID } from "node:crypto"
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { BadRequestException } from "../../exception"
import { Request } from "express"
import { StorageApproachEnum } from "../../enum"
import { tmpdir } from "node:os"

export const fileValidation = {
    image: ["image/jpg", "image/jpeg", "image/png"],
    files: ["application/json", "application/pds"]
}

export const localFileUpload = ({ fileSize = 5, storageApproach = StorageApproachEnum.MEMORY }: { fileSize?: number, storageApproach?: StorageApproachEnum }) => {

    const storage = storageApproach == StorageApproachEnum.MEMORY? multer.memoryStorage() : multer.diskStorage({
        destination(req,file,callback){
            callback(null , tmpdir())
        },
        filename(req,file,callback){
            callback(null , randomUUID()+file.originalname)
        }
    })
    return multer({ storage, limits: { fileSize: fileSize * 1024 * 1024 } })
}

export const processFile = async ({ customPath = "general", validation, file }: { customPath: string, validation: string[], file: Express.Multer.File }) => {
if(file.path){
    file.buffer = await readFile(file.path)
}
    const result = await fileTypeFromBuffer(file.buffer)
    if (!result || !validation.includes(result.mime)) {
        await unlink(file.path)
        throw new BadRequestException("Invalid format")
    }

    // await mkdir(resolve(`./assets/${customPath}`), { recursive: true })
    // const uniqueFileName = `assets/${customPath}/${randomUUID()}.${result.ext}`
    // await writeFile(resolve(`./${uniqueFileName}`), file.buffer)
    if(file.path){
        await unlink(file.path)
    }
    // file.path = uniqueFileName
    return file;


}

export const processArray = async ({ customPath = "general", validation, files }: { customPath?: string, validation: string[], files: Express.Multer.File[] }) => {
    const asets = []
    for (const file of files) {
        const path = await processFile({ customPath, validation, file })
        asets.push(path)
    }
    return asets
}


export const processFields = async ({ customPath = "general", validation, fields }: { customPath: string, validation: string[], fields: Record<string, Express.Multer.File[]> }) => {

    const assets = []

    for (const field of Object.keys(fields)) {
        const paths = await processArray({ customPath, validation, files: fields[field] as Express.Multer.File[] })
        assets.push({ key: field, paths })
    }

    return assets
}

export const processMulterUpload = async ({ req, customPath = "general", isRequired = true, validation = [] }: { req: Request, customPath: string, isRequired?: boolean, validation: string[] }) => {

    if (
        isRequired &&
        (
            !req.file
            &&
            !(Array.isArray(req.files) && req.files?.length)
            &&
            !(typeof req.files == "object" && Object.keys(req.files))
        )
    ) {
        throw new BadRequestException("file is required")
    }
    if (req.file) {
        await processFile({ file: req.file, validation, customPath })
    } else if (Array.isArray(req.files) && req.files?.length) {
        await processArray({ files: req.files, validation, customPath })
    } else if (typeof req.files == "object" && Object.keys(req.files ?? {}).length) {
        await processFields({ fields: req.files as Record<string, Express.Multer.File[]>, validation, customPath })
    }
}

