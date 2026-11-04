export class ApplicationException extends Error{

    constructor( message?:string , public status:number = 400 , cause?:unknown){
        super(message , {cause})
        this.name = this.constructor.name
        Error.captureStackTrace(this , this.constructor)
    }
}

export class BadRequestException extends ApplicationException{

    constructor( message:string = "BadRequest"  , cause?:unknown){
        super(message , 400 , cause)
    }
}
export class ConflictRequestException extends ApplicationException{

    constructor( message:string = "ConflictRequest"  , cause?:unknown){
        super(message , 409 , cause)
    }
}
export class NotFoundRequestException extends ApplicationException{

    constructor( message:string = "NotFoundRequest"  , cause?:unknown){
        super(message , 404 , cause)
    }
}
export class UnauthorizedRequestException extends ApplicationException{

    constructor( message:string = "UnauthorizedRequest"  , cause?:unknown){
        super(message , 401 , cause)
    }
}
export class ForbiddenRequestException extends ApplicationException{

    constructor( message:string = "ForbiddenRequest"  , cause?:unknown){
        super(message , 403 , cause)
    }
}
export class TooManyRequestException extends ApplicationException{

    constructor( message:string = "TooManyRequest"  , cause?:unknown){
        super(message , 429 , cause)
    }
}