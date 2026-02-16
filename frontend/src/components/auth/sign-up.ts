import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {MethodType} from "../../types/request-params.type";
import {LoginResponseType, LoginType, SignUpErrorType, SignUpResponseType} from "../../types/auth-response.type";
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
                let result: SignUpResponseType | SignUpErrorType = await HttpUtils.request('/signup', MethodType.post, false, {
                    name: this.nameElement.value,
                    lastName: this.lastNameElement.value,
                    email: this.emailElement.value,
                    password: this.passwordElement.value,
                    passwordRepeat: this.passwordRepeatElement.value,
                });
                let response: SignUpResponseType = result as SignUpResponseType;

                // Проверяем, что регистация прошла успешно
                if ((result as SignUpErrorType).error || !response || (response && (!response.user.id || !response.user.name || !response.user.lastName))) {
                    if (this.commonErrorElement) {
                        this.commonErrorElement.style.display = 'block';
                        return;
                    }
                }

                // Логинимся созданным пользователем
                if (this.emailElement && this.passwordElement) {
                    const result: LoginResponseType | DefaultResponseType = await HttpUtils.request('/login', MethodType.post, false, {
                        email: this.emailElement.value,
                        password: this.passwordElement.value,
                    });
                    const response: LoginType = (result as LoginResponseType).response;

                    // если получили успешный ответ
                    if (result.error || !response || (response && (!response.tokens.accessToken || !response.tokens.refreshToken || !response.user.id || !response.user.name || !response.user.lastName))) {
                        if (this.commonErrorElement)
                            this.commonErrorElement.style.display = 'block';
                        return;
                    }
                    // записываем данные Токинов в LocalStorage
                    AuthUtils.setAuthInfo(response.tokens.accessToken, response.tokens.refreshToken,
                        {id: response.user.id, name: (response.user.name + " " + response.user.lastName)});

                }
                this.openNewRoute('/');

            }
        }
    }