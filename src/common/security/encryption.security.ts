import crypto from "node:crypto"
import { ENC_KEY, IV_LENGTH } from "../../config.js"

export const encrypt = async (plainText:string):Promise<string>=>{
    const iv = crypto.randomBytes(IV_LENGTH)
    const cipher = crypto.createCipheriv("aes-256-cbc",ENC_KEY,iv)
    let encryptData = cipher.update(plainText,"utf-8","hex")
    encryptData += cipher.final("hex")
    return `${iv.toString("hex")}::${encryptData}`
    
}
export const decrypt = async (cipherText:string):Promise<string>=>{
    const [iv , encryptedData] = cipherText.split("::") as string[]
    const ivConvert = Buffer.from(iv as string,"hex")
    const decipherVector = crypto.createDecipheriv("aes-256-cbc",ENC_KEY,ivConvert)
    let plainText = decipherVector.update(encryptedData as string,"hex","utf-8")
    plainText += decipherVector.final("utf-8")
    return plainText
}