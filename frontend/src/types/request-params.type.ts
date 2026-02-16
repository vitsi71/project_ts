
export type RequestParamsType={
    method:MethodType,
    headers:HeadersType,
    body?:any|null
}

export enum MethodType {
    get='GET',
    post='POST',
    put='PUT',
    delete='DELETE'
}
export type HeadersType={
    'Content-type': 'application/json',
    'Accept': 'application/json',
    'x-auth-token'?:string
}
export type ResultType={
    error:boolean,
    response: Response|null,
    redirect?:string
}