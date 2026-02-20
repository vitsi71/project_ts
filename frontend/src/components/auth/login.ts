import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {MethodType, ResultRedirect, ResultType} from "../../types/request-params.type";
import {LoginType} from "../../types/auth-response.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {OpenNewRouteType} from "../../types/route.type";

export class Login {

    readonly emailElement: HTMLInputElement | null = document.getElementById('email') as HTMLInputElement;
    readonly passwordElement: HTMLInputElement | null = document.getElementById('password') as HTMLInputElement;
    readonly rememberMeElement: HTMLInputElement | null = document.getElementById('remember-me') as HTMLInputElement;
    readonly commonErrorElement: HTMLElement | null = document.getElementById('common-error');
    readonly processButtonElement: HTMLElement | null = document.getElementById('process-button');

    readonly openNewRoute: OpenNewRouteType;

    constructor(openNewRoute: OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        // проверяем, была ли сделана авторизация. Если accessTokenKey есть - открываем главную страницу
        if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey)) {
            this.openNewRoute('/');
            return;
        }
        if (this.processButtonElement)
            this.processButtonElement.addEventListener('click', this.login.bind(this))//bind(this) - чтобы контекст не менялся

    }

    private validateForm(): boolean {
        let isValid: boolean = true;
        if (this.emailElement) {

            if (this.emailElement.value && this.emailElement.value.match(/^\S+@\S+\.\S+$/)) {
                this.emailElement.classList.remove('is-invalid');
            } else {
                this.emailElement.classList.add('is-invalid');
                isValid = false;
            }
        }
        if (this.passwordElement) {
            if (this.passwordElement.value) {
                this.passwordElement.classList.remove('is-invalid');
            } else {
                this.passwordElement.classList.add('is-invalid');
                isValid = false;
            }
        }
        return isValid;
    }


    public async login(): Promise<void> {
        if (this.commonErrorElement)
            this.commonErrorElement.style.display = 'none';
        if (this.validateForm()) {
// Передаем параметры для запроса на backend
            if (this.emailElement && this.passwordElement && this.rememberMeElement) {
                const result: ResultType = await HttpUtils.request('/login', MethodType.post, false, {
                    email: this.emailElement.value,
                    password: this.passwordElement.value,
                    rememberMe: this.rememberMeElement.checked
                });
                if (result.error) return;
                if (result.redirect) {
                    return this.openNewRoute(ResultRedirect.login);
                }
                const response: LoginType | DefaultResponseType = result.response;

// если получили успешный ответ
                if ((response as DefaultResponseType).error || !response || (response && (!(response as LoginType).tokens.accessToken
                    || !(response as LoginType).tokens.refreshToken || !(response as LoginType).user.id
                    || !(response as LoginType).user.name || !(response as LoginType).user.lastName))) {
                    if (this.commonErrorElement)
                        this.commonErrorElement.style.display = 'block';
                    return;
                }
                // записываем данные Токинов в LocalStorage
                AuthUtils.setAuthInfo((response as LoginType).tokens.accessToken, (response as LoginType).tokens.refreshToken,
                    {
                        id: (response as LoginType).user.id,
                        name: ((response as LoginType).user.name + " " + (response as LoginType).user.lastName)
                    });
            }
            this.openNewRoute('/');
        }
    }
}