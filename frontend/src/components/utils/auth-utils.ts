import config from "../../../config/config";
import {TokenType} from "../../types/token.type";
import {RefreshResponseType, UserInfoType} from "../../types/auth-response.type";
import {DefaultResponseType} from "../../types/default-response.type";

export class AuthUtils {

    public static accessTokenKey: string = TokenType.accessToken;
    public static refreshTokenKey: string = TokenType.refreshToken;
    public static userInfoTokenKey: string = TokenType.userInfo;

    constructor() {
    }

// записываем accessToken, refreshToken и userInfo если есть в localStorage
    public static setAuthInfo(accessToken: string, refreshToken: string, userInfo:UserInfoType|null = null): void {
        localStorage.setItem(this.accessTokenKey, accessToken);
        localStorage.setItem(this.refreshTokenKey, refreshToken);
        if (userInfo) {
            localStorage.setItem(this.userInfoTokenKey, JSON.stringify(userInfo));
        }
    }

    // удаляем accessToken, refreshToken и userInfo из localStorage
    public static removeAuthInfo(): void {
        localStorage.removeItem(this.accessTokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        localStorage.removeItem(this.userInfoTokenKey);
    }

    // получаем ключи
    public static getAuthInfo(TokenKey: string | null): string | null {

        // если запрашиваемый ключ есть среди записанных в localStorage
        if (TokenKey && [this.accessTokenKey, this.refreshTokenKey, this.userInfoTokenKey].includes(TokenKey)) {
            // подтверждаем действительность ключа
            return localStorage.getItem(TokenKey);
        } else {
            return null;
        }
    }

    // обновление Token
    public static async updateRefreshToken(): Promise<boolean> {
        let result: boolean = false
        let refreshToken: string | null = this.getAuthInfo(this.refreshTokenKey);
        //если есть refreshToken в localStorage то делаем запрос на нбновление ключей
        if (refreshToken) {
            const response:Response = await fetch(config.api + '/refresh', {
                method: "POST",
                headers: {
                    'Content-type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({refreshToken: refreshToken}),
            });


            // если получен успешный ответ
            if (response && response.status === 200) {
                // обрабатываем ответ
                const tokens: DefaultResponseType | RefreshResponseType = await response.json();
                if ((tokens as RefreshResponseType)  && !((tokens as DefaultResponseType).error)){
                    // записываем новые ключи в localStorage
                    this.setAuthInfo((tokens as RefreshResponseType).tokens.accessToken, (tokens as RefreshResponseType).tokens.refreshToken);
                    result = true;
                }

            }
            if (!result) {// очищаем данные если не удалось обновить token
                this.removeAuthInfo();
            }
        }
        return result;
    }
}