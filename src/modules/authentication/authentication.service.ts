import { loginDto, SignupDto } from "./dto/authentication.dto";
import { BadRequestException, ConflictRequestException, NotFoundRequestException, TooManyRequestException } from "../../common/exception";
import { UserRepository } from "../../common/repository";
import { compare, encrypt, hash } from "../../common/security";
import { EmailSubjectEnum, ProviderEnum } from "../../common/enum";
import { emailEvent, UserEmailKey, UserEmailTrialsKey } from "../../common/utlis/email";
import { createOtp } from "../../common/utlis";
import { ILoginResponse, ISignupWithGmailResponse } from "./entities/authentication.entities";
import { tokenService } from "../../common/service/token.service";
import CacheService from "../../common/service/cache.service";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { WEB_CLIENT_IDS } from "../../config";
import { IUser } from "../../common/interface";
import { notificationService, NotificationService } from "../../common/service";

class AuthenticationService {

    private userRepository: UserRepository
    private notificationService : NotificationService
    private cacheService = CacheService
    private tokenService = tokenService
    private client: OAuth2Client
    constructor(){
       this.userRepository = new UserRepository()
       this.client = new OAuth2Client()
       this.notificationService = notificationService
    }

    async verifyGoogleAccount(idToken:string):Promise<TokenPayload> {
  const ticket = await this.client.verifyIdToken({
      idToken,
      audience: WEB_CLIENT_IDS
  });
  const payload = ticket.getPayload();

  if(!payload?.email_verified){
    throw new BadRequestException("email not verified")
  }

 return payload
}
    async signupWithGmail({idToken}:{idToken:string}, issuer:string):Promise<ISignupWithGmailResponse>{
      
    const {name , email , picture} = await this.verifyGoogleAccount(idToken)

    const existAccount = await this.userRepository.findOne({
        filter: { email:email as string }
    })
    if(existAccount){
        if(existAccount.provider != ProviderEnum.GOOGLE){
            throw new ConflictRequestException("Invalid Account Provider")
        }
        return {status: 200 , data: await this.tokenService.createLoginCredentials({user:existAccount , issuer})}
    }

    const user = await this.userRepository.createOne({

        data:{
            username:name,
            email,
            confirmEmail:new Date(),
            provider:ProviderEnum.GOOGLE,
            image:picture
        }
    })

    return {status: 201 ,   data: await this.tokenService.createLoginCredentials({user , issuer})}
} 

    async signup({ email , password , phone , username}:SignupDto['body']):Promise<IUser> {
        const user = await this.userRepository.findOne({filter:{email} , projection:{email:1} , options:{lean:true}})
        if(user) {
            throw new ConflictRequestException("Email Exist")
        }
        const account = await this.userRepository.createOne({
            data:{email , password , username , phone} ,
            options: {validateBeforeSave:true} 

            
        })
         await this.sendEmailOtp({
        email,
        subject: EmailSubjectEnum.CONFIRM_EMAIL
    })
        return account.toJSON()
    }

async sendEmailOtp({email , subject , expiresIn = 120 , maxTrials = 3 , blockInSeconds = 300 , title}:{email:string , subject:EmailSubjectEnum , expiresIn?:number , maxTrials?:number , blockInSeconds?:number , title?:string}){

    const existOTP_TTL = await this.cacheService.ttl({key:UserEmailKey({email , subject})})

    if(existOTP_TTL>0){
        throw new ConflictRequestException(`Sorry we cannot create new otp while existing one still valid please try again later after ${existOTP_TTL}s`)
    }
    const oldTrials = await this.cacheService.get({key:UserEmailTrialsKey({email , subject})}) ?? 0
    if(oldTrials >= maxTrials){
        throw new TooManyRequestException("Max otp trials has been reached")
    }
       const code = createOtp();
    await this.cacheService.set({
        key:UserEmailKey({email , subject}),
        value:await hash(code.toString()),
        ttl:expiresIn
    })
  const currentTrials =  await this.cacheService.incrementBy({key:UserEmailTrialsKey({email,subject}) });
  if(currentTrials >= maxTrials){
    await this.cacheService.expire({key:UserEmailTrialsKey({email,subject}) , ttl:blockInSeconds})
  }
     emailEvent.emit("sendEmail" , {recipients:{to:email} , subject , data:{code},title:title??subject})

} 
async confirmEmail ({otp,email}:{otp:number , email:string}){
    const account = await this.userRepository.findOne({
        filter:{email,provider:ProviderEnum.SYSTEM , confirmEmail:{$exists:false}}
    })
    if(!account){
        throw new NotFoundRequestException("Invalid Account")
    }
    const key = UserEmailKey({
        email,
        subject:EmailSubjectEnum.CONFIRM_EMAIL
    })
    const hashOtp = await this.cacheService.get({key})

    if(!hashOtp || !await compare(otp.toString() , hashOtp)){
        throw new ConflictRequestException("Invalid OTP")
    }

account.confirmEmail = new Date()
await account.save()
await this.cacheService.del({key})
return

}

async resendConfirmEmail ({email}:{email:string}){
    const account = await this.userRepository.findOne({
        filter:{email,provider:ProviderEnum.SYSTEM , confirmEmail:{$exists:false}}
    })
    if(!account){
        throw new NotFoundRequestException("Invalid Account")
    }
    await this.sendEmailOtp({email , subject:EmailSubjectEnum.CONFIRM_EMAIL})

return 

}

async login({email,password, FCM}:loginDto,issuer:string):Promise<ILoginResponse>{
    const account = await this.userRepository.findOne({
        filter:{email,provider:ProviderEnum.SYSTEM , confirmEmail:{$exists:true}},
    })


    if (!account) {
    throw new NotFoundRequestException("Invalid login data")
    }
    
    const match = await compare(password,account.password)
    if(!match) throw new NotFoundRequestException("Not Exist")

        if(FCM){
            const tokens = await this.notificationService.getFCMs({userId:account._id})
            await this.notificationService.sendNotifications({tokens , title:"NEW LOGIN" , body:"NEW LOGIN SESSION"})
            await this.notificationService.addFCM({userId:account._id , FCMToken:FCM})
        }

return await this.tokenService.createLoginCredentials({user:account,issuer})
}
}

export default new AuthenticationService();