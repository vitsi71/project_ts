import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {ResponseCategoryType} from "../../types/response-category.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {MethodType, ResultRedirect, ResultType} from "../../types/request-params.type";
import {CategoriesType} from "../../types/response-operation.type";

export class Debit {
    readonly openNewRoute: OpenNewRouteType;
    private popupDelete: HTMLElement | null = document.getElementById('popup_delete');
    private debitLink: HTMLElement | null = document.getElementById('debit_link');
    private btnCategory: HTMLElement | null = document.getElementById('btn-category');
    private homeCollapse: HTMLElement | null = document.getElementById('home-collapse');
    private navCollapse: HTMLElement | null = document.getElementById('nav-collapse');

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

        this.getDebitCategory().then()
    }

    //запрос уже созданных категорий расходов
    private async getDebitCategory(): Promise<void> {

        const result: ResultType = await HttpUtils.request('/categories/' + CategoriesType.income + '/');

        if (result.error) return alert(' Возникла ошибка при запросе категорий доходов Обратитесь в поддержку');
        if (result.redirect) return this.openNewRoute(ResultRedirect.login);

        const response: Array<ResponseCategoryType> | DefaultResponseType = result.response;
        if ((response as DefaultResponseType).error || !response) {
            return alert(' Возникла ошибка при запросе категорий доходов Обратитесь в поддержку');
        }
        this.showDebitCategory(response as Array<ResponseCategoryType>);
    }

    private showDebitCategory(response: Array<ResponseCategoryType>): void {
        const debitCategories: HTMLElement | null = document.getElementById('debit_categories');
        const addCategory: HTMLElement | null = document.getElementById('add_category');


        for (let i: number = 0; i < response.length; i++) {

            if (response[i].title && response[i].id) {
                const category: HTMLElement = document.createElement('div');
                category.classList.add('content-category-block');

                const title: HTMLElement = document.createElement('span');
                title.classList.add('font-m', 'w-100', 'lh-1');
                title.innerText = response[i].title;
                category.appendChild(title);

                const buttonBlock: HTMLElement = document.createElement('div');
                category.appendChild(buttonBlock);

                const buttonEdit: HTMLAnchorElement = document.createElement('a');
                buttonBlock.appendChild(buttonEdit);
                buttonEdit.href = '/debit_edit?id=' + response[i].id;
                buttonEdit.classList.add('btn', 'btn-primary', 'font-m', 'fs-14px', 'px-3');
                buttonEdit.type = 'button';
                buttonEdit.innerText = 'Редактировать';

                const buttonDelete: HTMLButtonElement = document.createElement('button');
                buttonBlock.appendChild(buttonDelete);
                buttonDelete.classList.add('btn', 'btn-danger', 'font-m', 'fs-14px', 'px-3', 'ms-2');
                buttonDelete.type = 'button';
                buttonDelete.innerText = 'Удалить';
                buttonDelete.addEventListener('click', (): void => this.deleteCategory(response[i].id, response[i].title));
                if (debitCategories)
                    debitCategories.insertBefore(category, addCategory);
            }
        }
    }

    private deleteCategory(id: number, title: string): void {
        if (this.popupDelete)
            this.popupDelete.classList.remove('d-none');
        const textCategory: HTMLElement | null = document.getElementById('text_category');
        const buttonPopupCancel: HTMLElement | null = document.getElementById('button_popup_cancel');
        const buttonPopupDelete: HTMLElement | null = document.getElementById('button_popup_delete');

        if (textCategory && buttonPopupCancel && buttonPopupDelete) {
            textCategory.innerText = title;
            buttonPopupCancel.addEventListener('click', (): void => {
                if (this.popupDelete) {
                    this.popupDelete.classList.add('d-none')
                }
                this.openNewRoute('debit');
            });
            buttonPopupDelete.addEventListener('click', async (): Promise<void> => {
                if (this.popupDelete) {
                    this.popupDelete.classList.add('d-none');
                    const response: ResultType = await HttpUtils.request('/categories/' + CategoriesType.income + '/' + id, MethodType.delete);
                    if (response.error) {
                        return alert(' Возникла ошибка при запросе удалении категорий доходов Обратитесь в поддержку');
                    }
                }
                this.openNewRoute('debit');
            });
        }
    }

}