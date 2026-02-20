import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {ResponseCategoryType} from "../../types/response-category.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {MethodType, ResultRedirect, ResultType} from "../../types/request-params.type";
import {CategoriesType} from "../../types/response-operation.type";

export class Credit_add {
    readonly openNewRoute: OpenNewRouteType;

    readonly creditLink: HTMLElement | null = document.getElementById('credit_link');
    readonly btnCategory: HTMLElement | null = document.getElementById('btn-category');
    readonly homeCollapse: HTMLElement | null = document.getElementById('home-collapse');
    readonly navCollapse: HTMLElement | null = document.getElementById('nav-collapse')
    readonly input: HTMLInputElement | null = document.getElementById('credit_add_name') as HTMLInputElement;

    constructor(openNewRoute: OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        // проверяем, была ли сделана авторизация. Если  нет accessToken или refreshToken - открываем страницу login
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            this.openNewRoute('login');
            return;
        }
        if (this.creditLink && this.btnCategory && this.homeCollapse && this.navCollapse) {
            this.creditLink.classList.add('active');
            this.btnCategory.classList.add('active');
            this.homeCollapse.classList.add('show');
            this.navCollapse.classList.add('active');
        }

        this.addCategory().then();
    }

    private async addCategory(): Promise<void> {

        const result: ResultType = await HttpUtils.request('/categories/' + CategoriesType.expense + '/');

        if (result.error) return alert(' Возникла ошибка при запросе категорий расходов Обратитесь в поддержку');

        if (result.redirect) return this.openNewRoute(ResultRedirect.login);
        const response: Array<ResponseCategoryType> | DefaultResponseType = result.response;

        if ((response as DefaultResponseType).error || !response) {
            return alert(' Возникла ошибка при запросе категорий расходов Обратитесь в поддержку');
        }
        const categoryName: string[] = [];
        for (let i: number = 0; i < (response as Array<ResponseCategoryType>).length; i++) {
            if((response as Array<ResponseCategoryType>)[i].title)
            categoryName.push((response as Array<ResponseCategoryType>)[i].title.toLowerCase().trim());
        }
        const saveBtn: HTMLElement | null = document.getElementById('save_btn');
        if (saveBtn)
            saveBtn.addEventListener('click', (): Promise<void> => this.saveChange(categoryName));
    }

    private async saveChange(categoryName: string[]): Promise<void> {
        // валидация поля ввода
        if (this.input) {
            if (!this.input.value) {
                return this.input.classList.add('is-invalid');
            }
            this.input.classList.remove('is-invalid');

            //проверка на наличие
            if (categoryName.includes(this.input.value.toLowerCase().trim())) {
                console.log('Категория есть');

            } else {
                //делаем название категории с большой буквы
                const inputText: string = this.input.value.charAt(0).toUpperCase() + this.input.value.trim().slice(1);
                const response: ResultType= await HttpUtils.request('/categories/' + CategoriesType.expense + '/', MethodType.post, true, {"title": inputText});
                if (response.error) {
                    return alert(' Возникла ошибка при запросе на добавление категорий расходов Обратитесь в поддержку');
                }
            }
        }
        this.openNewRoute('credit');
    }
}