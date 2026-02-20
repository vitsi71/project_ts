import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {MethodType, ResultRedirect, ResultType} from "../../types/request-params.type";
import {LoginType, SignUpErrorType, SignUpResponseType} from "../../types/auth-response.type";
import {DefaultResponseType} from "../../types/default-response.type";

export class SignUp {
    readonly openNewRoute: OpenNewRouteType;
    readonly nameElement: HTMLInputElement | null = document.getElementById('name') as HTMLInputElement;
    readonly lastNameElement: HTMLInputElement | null = document.getElementById('last-name') as HTMLInputElement;
    readonly emailElement: HTMLInputElement | null = document.getElementById('email') as HTMLInputElement;
    readonly passwordElement: HTMLInputElement | null = document.getElementById('password') as HTMLInputElement;
    readonly passwordRepeatElement: HTMLInputElement | null = document.getElementById('password-repeat') as HTMLInputElement;
    readonly commonErrorElement: HTMLElement | null = document.getElementById('common-error');
    readonly processButtonElement: HTMLElement | null = document.getElementById('process-button');

    constructor(openNewRoute: OpenNewRouteType) {
        this.openNewRoute = openNewRoute;
        // проверяем, была ли сделана авторизация. Если accessTokenKey есть - открываем главную страницу
        if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey)) {
            this.openNewRoute('/');
            return;
        }


        if (this.processButtonElement) {
            this.processButtonElement.addEventListener('click', this.signUp.bind(this))//bind(this) - чтобы контекст не менялся
        }
    }

    private validateForm(): boolean {
        let isValid: boolean = true;
        if (this.nameElement) {
            if (this.nameElement.value && this.nameElement.value.match(/^[А-ЯЁ][а-яё]+\s*[А-ЯЁёа-я]+$/)) {
                this.nameElement.classList.remove('is-invalid');
            } else {
                this.nameElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.lastNameElement) {
            if (this.lastNameElement.value && this.lastNameElement.value.match(/^[А-ЯЁ][а-яё]+\s*[А-ЯЁёа-я]+$/)) {
                this.lastNameElement.classList.remove('is-invalid');
            } else {
                this.lastNameElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.emailElement) {
            if (this.emailElement.value && this.emailElement.value.match(/^\S+@\S+\.\S+$/)) {
                this.emailElement.classList.remove('is-invalid');
            } else {
                this.emailElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.passwordElement) {
            if (this.passwordElement.value && this.passwordElement.value.match(/^(?=.*\d)(?=.*[A-ZА-Я]).{8,}$/)) {
                this.passwordElement.classList.remove('is-invalid');
            } else {
                this.passwordElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.passwordRepeatElement && this.passwordElement) {
            if (this.passwordRepeatElement.value && this.passwordRepeatElement.value === this.passwordElement.value) {
                this.passwordRepeatElement.classList.remove('is-invalid');
            } else {
                this.passwordRepeatElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    private async signUp(): Promise<void> {

        if (this.commonErrorElement)
            this.commonErrorElement.style.display = 'none';

        if (this.nameElement && this.lastNameElement && this.emailElement && this.passwordElement
            && this.passwordRepeatElement) {
            if (this.validateForm()) {
                let result: ResultType = await HttpUtils.request('/signup', MethodType.post, false, {
                    name: this.nameElement.value,
                    lastName: this.lastNameElement.value,
                    email: this.emailElement.value,
                    password: this.passwordElement.value,
                    passwordRepeat: this.passwordRepeatElement.value,
                });
                if (result.error) return;
                const response: SignUpResponseType | SignUpErrorType | DefaultResponseType = result.response;

                // Проверяем, что регистация прошла успешно
                if ((response as (SignUpErrorType | DefaultResponseType)).error || !response || (response &&
                    (!(response as SignUpResponseType).user.id || !(response as SignUpResponseType).user.name
                        || !(response as SignUpResponseType).user.lastName))) {
                    if (this.commonErrorElement) {
                        this.commonErrorElement.style.display = 'block';
                        return;
                    }
                }

                // Логинимся созданным пользователем
                if (this.emailElement && this.passwordElement) {

                    const result: ResultType = await HttpUtils.request('/login', MethodType.post, false, {
                        email: this.emailElement.value,
                        password: this.passwordElement.value,
                    });
                    if (result.error) return;
                    if (result.redirect) {
                        return this.openNewRoute(ResultRedirect.login);
                    }
                    const response: LoginType | DefaultResponseType = result.response;

                    // если получили успешный ответ
                    if ((response as DefaultResponseType).error || !response || (response &&
                        (!(response as LoginType).tokens.accessToken || !(response as LoginType).tokens.refreshToken
                            || !(response as LoginType).user.id || !(response as LoginType).user.name
                            || !(response as LoginType).user.lastName))) {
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
}