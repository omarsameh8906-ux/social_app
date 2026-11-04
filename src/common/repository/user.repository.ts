import { DB_Repository } from "./base.repository";
import { IUser } from "../interface";
import { userModel } from "../../DB/model";



export  class UserRepository extends DB_Repository<IUser> {
    constructor() {
        super(userModel)
    }

    
}