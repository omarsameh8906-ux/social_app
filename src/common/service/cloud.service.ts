import { CompleteMultipartUploadCommandOutput, DeleteObjectCommand, DeleteObjectCommandOutput, DeleteObjectsCommand, DeleteObjectsCommandOutput, GetObjectCommand, GetObjectCommandOutput, ListObjectsV2Command, ListObjectsV2CommandOutput, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { APPLICATION_NAME, AWS_ACCESS_KEY_ID, AWS_ACCESS_SECRET_KEY, AWS_BUCKET_NAME, AWS_REGION, AWS_S3_EXPIRES_IN } from "../../config";
import { randomUUID } from "node:crypto";
import { IFile } from "../types";
import { Progress, Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";


export class CloudService {

    private cloudClient: S3Client
    constructor() {
    this.cloudClient = new S3Client({
        region: AWS_REGION,
        followRegionRedirects: true,
        credentials: {
            accessKeyId: AWS_ACCESS_KEY_ID,
            secretAccessKey: AWS_ACCESS_SECRET_KEY
        }
    });
}
   

    private generateKey({ path = "public", file }: { path?: string, file: IFile }) {
        return `${APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`
    }


    async createPreSignedUploadAssetLink({ 
        Bucket = AWS_BUCKET_NAME,
        path = "PUBLIC",
        ContentType,
        OriginalName,
        expiresIn = AWS_S3_EXPIRES_IN
    }: { 
        Bucket?: string,
        path?: string ,
        ContentType:string,
        OriginalName:string,
        expiresIn?:number
    }): Promise<{url:string , key: string}> {
        const command = new PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file:{originalname:OriginalName} as IFile }),
            ContentType
        })
        if (!command.input.Key) {
            throw new Error("Fail to upload this asset")
        }
        const url = await getSignedUrl(this.cloudClient , command , {expiresIn})
        return {url , key: command.input.Key}
    }
    async uploadAsset({ Bucket = AWS_BUCKET_NAME, ACL = ObjectCannedACL.private, path = "PUBLIC", file}: { Bucket?: string, ACL?: ObjectCannedACL, path?: string, file: IFile}): Promise<string> {
        const command = new PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file }),
            ACL,
            Body: file.buffer,
            ContentType: file.mimetype
        })
        await this.cloudClient.send(command)
        if (!command.input.Key) {
            throw new Error("Fail to upload this asset")
        }
        return command.input.Key
    }
    async uploadLargeAsset({ Bucket = AWS_BUCKET_NAME, ACL = ObjectCannedACL.private, path = "PUBLIC", file, partSize = 5 }: { Bucket?: string, ACL?: ObjectCannedACL, path?: string, file: IFile, partSize?: number }): Promise<CompleteMultipartUploadCommandOutput> {
        const upload = new Upload({
            client: this.cloudClient,
            params: {
                Bucket,
                Key: this.generateKey({ path, file }),
                ACL,
                Body: file.buffer,
                ContentType: file.mimetype
            },
            partSize: partSize * 1024 * 1024
        })

        upload.on("httpUploadProgress", (process: Progress) => {

        })

        return await upload.done()
    }
    async uploadAssets({ Bucket = AWS_BUCKET_NAME, ACL = ObjectCannedACL.private, path = "PUBLIC", files }: { Bucket?: string, ACL?: ObjectCannedACL, path?: string, files: IFile[] }): Promise<string[]> {
        return await Promise.all(files.map((file) => this.uploadAsset({ file, ACL, Bucket, path })))

    }
    async uploadLargeAssets({ Bucket = AWS_BUCKET_NAME, ACL = ObjectCannedACL.private, path = "PUBLIC", files, partSize = 5 }: { Bucket?: string, ACL?: ObjectCannedACL, path?: string, files: IFile[], partSize?: number }): Promise<string[]> {
        const result = await Promise.all(files.map((file) => this.uploadLargeAsset({ file, ACL, Bucket, path, partSize })))
        return result.map(ele => ele.Key) as string[]
    }
    async getAsset({ Bucket = AWS_BUCKET_NAME, Key }: { Bucket?: string, Key: string }): Promise<GetObjectCommandOutput> {
        const command = new GetObjectCommand({
            Bucket,
            Key,
        })
        return await this.cloudClient.send(command)


    }
    async deleteAsset({ Bucket = AWS_BUCKET_NAME, Key }: { Bucket?: string, Key: string }): Promise<DeleteObjectCommandOutput> {
        const command = new DeleteObjectCommand({
            Bucket,
            Key,
        })
        return await this.cloudClient.send(command)


    }
    async deleteAssets({ Bucket = AWS_BUCKET_NAME, Keys }: { Bucket?: string, Keys: string[] }): Promise<DeleteObjectsCommandOutput> {
        const command = new DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys.map(key => { return { Key: key } })
            }
        })
        return await this.cloudClient.send(command)


    }
    async listFolderDirs({ Bucket = AWS_BUCKET_NAME, Prefix }: { Bucket?: string, Prefix: string }): Promise<ListObjectsV2CommandOutput> {
        const command = new ListObjectsV2Command({
            Bucket,
            Prefix:`${APPLICATION_NAME}/${Prefix}`
        })
        return await this.cloudClient.send(command)


    }
    async deleteFolderByPrefix({ Bucket = AWS_BUCKET_NAME, Prefix }: { Bucket?: string, Prefix: string }): Promise<DeleteObjectsCommandOutput> {
        const {Contents} = await this.listFolderDirs({Bucket, Prefix})
        const Keys = Contents?.map((ele)=>ele.Key as string) || []
       return await this.deleteAssets({Keys, Bucket})
    }

}
export const cloudService = new CloudService()