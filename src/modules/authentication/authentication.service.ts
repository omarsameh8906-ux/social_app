import { SignupDto } from "./dto/authentication.dto";
import { ConflictRequestException } from "../../common/exception";
import { UserRepository } from "../../common/repository";
import { encrypt, hash } from "../../common/security";
import {CacheService} from "../../common/service/cache.service";
import {cacheService as cacheService2} from "../../common/service/index";


class AuthenticationService {

    private userRepository: UserRepository
    constructor(){
       
       this.userRepository = new UserRepository()
        
    }
    async signup({ email , password , phone , username}:SignupDto['body']):Promise<any> {
        const user = await this.userRepository.findOne({filter:{email} , projection:{email:1} , options:{lean:true}})
        if(user) {
            throw new ConflictRequestException("Email Exist")
        }
        const account = await this.userRepository.createOne({
            data:{email , password:await hash(password) , username , phone:await encrypt(phone)} ,
            options: {validateBeforeSave:true

            }})
        return account.toJSON()
    }
}

export default new AuthenticationService();