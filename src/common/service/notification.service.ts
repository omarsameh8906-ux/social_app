
import { initializeApp, App, cert } from "firebase-admin/app"
import { resolve } from "node:path"
import { readFileSync } from "node:fs"
import { getMessaging } from "firebase-admin/messaging"
import cacheService, { CacheService } from "./cache.service"
import { Types } from "mongoose"

type UserId = Types.ObjectId | string
export class NotificationService {
    private cacheService: CacheService
    private readonly client: App
    constructor() {
        this.cacheService = cacheService
        const secretFile = JSON.parse(
            readFileSync(
                resolve('config', 'social-app-ec8dc-firebase-adminsdk-fbsvc-c1acf0c404.json'),
                'utf8',
            ),
        )
        this.client = initializeApp({
            credential: cert(secretFile)
        })
    }

    userkey(userId: UserId) {
        return `user:FCM:${userId.toString()}`
    }
    async addFCM({ userId, FCMToken }: { userId: UserId, FCMToken: string }) {
        return await this.cacheService.sAdd({ key: this.userkey(userId), value: FCMToken })
    }
    async removeFCM({userId, FCMToken}:{userId: UserId, FCMToken: string}) {
        return await this.cacheService.sRem({ key: this.userkey(userId), value: FCMToken })
    }
    async getFCMs({userId}:{userId: UserId}) {
        return await this.cacheService.sMembers({ key: this.userkey(userId) })
    }
    async hasFCMs({userId}:{userId: UserId}) {
        return await this.cacheService.sCard({ key: this.userkey(userId) })
    }
    async removeFCMUser({userId}:{userId: UserId}) {
        return await this.cacheService.del({ key: this.userkey(userId) })
    }



    async sendNotification({ token, title, body }: { token: string, title: string, body: string }) {
        return getMessaging(this.client).send({ token, notification: { title, body } })
    }
    async sendNotifications({ tokens, title, body }: { tokens: string[], title: string, body: string }) {
        await Promise.allSettled(tokens.map(token=> {return this.sendNotification({token , title , body})}))
    }
}
export const notificationService = new NotificationService()