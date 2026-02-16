export enum TokenType {
    accessToken = 'accessToken',
    refreshToken = 'refreshToken',
    userInfo = 'userInfo'
}

export type TokensType={
        accessToken:string,
        refreshToken: string,
}