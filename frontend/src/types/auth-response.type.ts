import {TokensType} from "./token.type";

export type UserType = {
    name: string,
    email?: string,
    lastName: string,
    id: number
}
export type UserInfoType = {
    name: string,
    id: number
}

export type RefreshResponseType = {
    tokens: TokensType
}

export type LoginResponseType = {
   error:boolean,
   response: LoginType
}
export type LoginType = {
    tokens: TokensType,
    user: UserType
}

export type SignUpResponseType = {
     user:UserType
}
export type SignUpErrorType = {
    error: boolean,
    message: string,
    validation?:ValidationErrorType[]
}
type ValidationErrorType = {
    key:string,
    message: string
}