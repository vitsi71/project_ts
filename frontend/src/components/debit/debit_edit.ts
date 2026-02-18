import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {ResponseCategoryType} from "../../types/response-category.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {MethodType} from "../../types/request-params.type";

export class Debit_edit {
    readonly openNewRoute: OpenNewRouteType;

    readonly debitLink: HTMLElement | null = document.getElementById('debit_link');
    readonly btnCategory: HTMLElement | null = document.getElementById('btn-category');
    readonly homeCollapse: HTMLElement | null = document.getElementById('home-collapse');
    readonly navCollapse: HTMLElement | null = document.getElementById('nav-collapse')
    readonly input: HTMLInputElement | null = document.getElementById('debit_add_name') as HTMLInputElement;

    constructor(openNewRoute: OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        // проверяем, была ли сделана авторизация. Если  нет accessToken или refreshToken - открываем страницу login
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            this.openNewRoute('login');
            return;
        }
        if (this.debitLink && this.btnCategory && this.homeCollapse && this.navCollapse) {
            this.debitLink.classList.add('active');
            this.btnCategory.classList.add('active');
            this.homeCollapse.classList.add('show');
            this.navCollapse.classList.add('active');
        }
        const urlParams = new URLSearchParams(window.location.search);// получение параметров из URL
        const id: string | null = urlParams.get('id');

        this.editCategory(id).then();
    }


    async editCategory(id: string | null): Promise<void> {
        const result: ResponseCategoryType | DefaultResponseType = await HttpUtils.request('/categories/income/' + id);
        const response: ResponseCategoryType = result as ResponseCategoryType;
        if ((result as DefaultResponseType).error || !response || (response && !response.title)) {
            return alert(' Возникла ошибка при запросе категорий расходов Обратитесь в поддержку');
        }
        if (this.input)
            this.input.value = response.title;
        const saveBtn: HTMLElement | null = document.getElementById('save_btn');
        if (saveBtn)
            saveBtn.addEventListener('click', (): Promise<void> => this.saveChange(id, response.title));
    }


    private async saveChange(id: string | null, title: string): Promise<void> {
        // валидация поля ввода
        if (this.input) {
            if (!this.input.value) {
                return this.input.classList.add('is-invalid');
            }
            this.input.classList.remove('is-invalid');
            // проверка на внесение изменений
            if (title.toLowerCase().trim() === this.input.value.toLowerCase().trim()) {
                console.log('Изменений нет');

            } else {
                //делаем название категории с большой буквы
                const inputText: string = this.input.value.charAt(0).toUpperCase() + this.input.value.trim().slice(1);
                await HttpUtils.request('/categories/income/' + id, MethodType.put, true, {"title": inputText});
            }
        }
        this.openNewRoute('debit');
    }

}