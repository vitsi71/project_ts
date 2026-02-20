import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {MethodType, ResultRedirect, ResultType} from "../../types/request-params.type";
import {BalanceResponseType} from "../../types/balance-response.type";
import {DefaultResponseType} from "../../types/default-response.type";


export class Layout {
    readonly openNewRoute: OpenNewRouteType;

    readonly nav_collapse: HTMLElement | null = document.getElementById('nav-collapse');
    readonly btn_category: HTMLElement | null = document.getElementById('btn-category');
    readonly popupEdit: HTMLElement | null = document.getElementById('popup_edit');
    readonly saveButton: HTMLElement | null = document.getElementById('layout_popup_save');
    readonly cancelButton: HTMLElement | null = document.getElementById('layout_popup_cancel');
    readonly user: HTMLElement | null = document.getElementById('user');
    private balance: HTMLInputElement | null = document.getElementById('balance') as HTMLInputElement;
    private val: string = '';

    constructor(openNewRoute: OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        if (this.btn_category) this.btn_category.addEventListener('click', this.borderVisable.bind(this));

        // вставка данных по пользователю из localStorage. JSON.parse преобразует строку JSON в массив
        if (this.user) {
            try {
                this.user.innerText = JSON.parse(localStorage.userInfo).name;
            } catch (e) {
                this.user.innerText = 'ошибка запроса';
            }
        }

        if (this.balance) {
            this.getBalance().then(value => {
                this.balance!.value = value + '$';
                this.val = value as string;
            });
            this.balance.addEventListener('focusin', (): string | null => this.balance!.value = this.val);
            this.balance.addEventListener('focusout', () => this.balanceEdit(this.val));
        }
    }


//запрос баланса
    private async getBalance(): Promise<string | void> {
        const result: ResultType = await HttpUtils.request('/balance');
        if (result.error) return alert(' Возникла ошибка при запросе баланса. Обратитесь в поддержку');
        if (result.redirect) return this.openNewRoute(ResultRedirect.login);

        const response: BalanceResponseType | DefaultResponseType = result.response;
        if ((response as DefaultResponseType).error || !response) {
            return alert(' Возникла ошибка при запросе баланса. Обратитесь в поддержку');
        }
        return (response as BalanceResponseType).balance.toString();
    }

//изменение баланса
    private balanceEdit(balance: string): void {
        let newBalance: string = (this.balance as HTMLInputElement).value;

        if (!newBalance || Number(newBalance) === Number(balance)) {
            (this.balance as HTMLInputElement).value = balance + '$';
        } else {
            if (this.popupEdit) this.popupEdit.classList.remove('d-none');
            const newBalanceElement: HTMLElement | null = document.getElementById('new-balance')
            if (newBalanceElement) newBalanceElement.innerText = newBalance;
            if (this.saveButton) this.saveButton.addEventListener('click', (): Promise<void> => this.editBalance());
            if (this.cancelButton) this.cancelButton.addEventListener('click', (): void => {
                if (this.popupEdit) this.popupEdit.classList.add('d-none');
                (this.balance as HTMLInputElement).value = balance + '$';
            })
        }
    }

//сохранение измененного баланса
    private async editBalance(): Promise<void> {
        if (this.popupEdit) this.popupEdit.classList.add('d-none');
        const result: ResultType = await HttpUtils.request('/balance', MethodType.put, true,
            {"newBalance": (this.balance as HTMLInputElement).value});

        if (result.error) return alert(' Возникла ошибка при изменении баланса. Обратитесь в поддержку');
        if (result.redirect) return this.openNewRoute(ResultRedirect.login);

        const response: BalanceResponseType | DefaultResponseType = result.response;
        if (result.error || !response || (response && !(response as BalanceResponseType).balance)) {
            return alert(' Возникла ошибка при изменении баланса. Обратитесь в поддержку');
        } else {
            (this.balance as HTMLInputElement).value = (response as BalanceResponseType).balance + '$';
            this.val = (response as BalanceResponseType).balance.toString();

        }

    }

    private borderVisable(): void {

        if (this.btn_category && this.nav_collapse) {
            if (this.btn_category.getAttribute('aria-expanded') === 'true') {
                this.nav_collapse.classList.add('active');
            } else {
                this.nav_collapse.classList.remove('active');
            }
        }
    }
}