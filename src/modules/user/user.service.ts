import { logoutEnum } from "../../common/enum";
import { ConflictRequestException } from "../../common/exception";
import { UserRepository } from "../../common/repository";
import { CacheService, cloudService, CloudService, JwtPayloadType, tokenService, TokenService } from "../../common/service";
import cacheService from "../../common/service/cache.service";
import { IFile } from "../../common/types/multer.types";
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config";
import { HUser } from "../../DB/model";


export class UserService {

    private readonly tokenService: TokenService
    private readonly cacheService: CacheService
    private readonly userRepository: UserRepository
    private readonly cloudService: CloudService

    constructor() {
        this.tokenService = tokenService
        this.cacheService = cacheService
        this.userRepository = new UserRepository()
        this.cloudService = cloudService
    }
    async profileImage(file:IFile , user:HUser):Promise<string> {
     const key = await this.cloudService.uploadAsset({
            file,
            folder:`User/${user._id.toString()}`
        })
        return key
    }
    async rotateToken(payload: JwtPayloadType, user: HUser, issuer: string) {
        const accessExpiresIn = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000
        const currentTime = Date.now() + (30 * 60000);
        if (currentTime < accessExpiresIn) {
            throw new ConflictRequestException("sorry we cannot create new login credentials while current access token still within valid range")
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer })
        await this.tokenService.createRevokeToken({ payload })
        return data
    }
    async logout(payload: JwtPayloadType, user: HUser, { action = logoutEnum.DEVICE }: { action: logoutEnum }) {
        switch (action) {
            case logoutEnum.ALL:
                user.changeCredentialsTime = new Date();
                await user.save()
                await this.cacheService.del({ key: await this.cacheService.keys({ prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub }) }) })
                break;
            default:
                await this.tokenService.createRevokeToken({ payload })
                break;
        }
        return
    }
}

export const userService = new UserService()