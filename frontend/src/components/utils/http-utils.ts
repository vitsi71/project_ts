import config from "../../../config/config";
import {AuthUtils} from "./auth-utils";
import {MethodType, RequestParamsType, ResultType} from "../../types/request-params.type";

export class HttpUtils {

       // шаблон запроса на backend
   public static async request(url:string, method:MethodType = MethodType.get, useAuth:boolean = true, body:any|null = null):Promise<any> {

        const result:ResultType = {
            error: false,
            response: null
        }


        const params:RequestParamsType = {
            method: method,
            headers: {
                'Content-type': 'application/json',
                'Accept': 'application/json',
            },
        };
        // если требуется авторизация - добавляем в headers accessToken
        let token:string|null = null;
        if (useAuth) {
            token = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
            if (token) {
                params.headers['x-auth-token'] = token;
            }
        }
        // заполняем данные для запроса
        if (body) {
            params.body = JSON.stringify(body); // JSON.stringify - чтобы не было ошибки в CORS запросе
        }
        // ответ с обработчиком ошибок
        let response:Response|null = null;
        try {
            response = await fetch(config.api + url, params);
            result.response = await response.json();
        } catch (e) {
            result.error = true;
            return result;
        }

        if (response.status < 200 || response.status >= 300) {
            result.error = true;
            if (useAuth && response.status === 401) {
                // 1 - токена нет
                if (!token) {
                    return result.redirect = '/login';
                } else {
                    // 2 - токен просрочен
                    const updateTokenResult:boolean = await AuthUtils.updateRefreshToken();

                    if (updateTokenResult) {
                        //запрос повторно
                        return this.request(url, method, useAuth, body);

                    } else {
                        result.redirect = '/login';
                    }
                }
            }
        }
        return result;
    }
}