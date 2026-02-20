import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {CategoriesType, ResponseOperationType} from "../../types/response-operation.type";
import {PeriodDateType, PeriodType} from "../../types/period.type";
import {MethodType, ResultRedirect, ResultType} from "../../types/request-params.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {ResponseCategoryType} from "../../types/response-category.type";

export class Item_edit {
    readonly openNewRoute: OpenNewRouteType;

    readonly debit_credit_link: HTMLElement | null = document.getElementById('debit_credit_link');
    private type: CategoriesType = CategoriesType.income;
    readonly selectCategory: HTMLSelectElement | null = document.getElementById('select_category') as HTMLSelectElement;
    readonly amountOperation: HTMLInputElement | null = document.getElementById('amount_operation') as HTMLInputElement;
    readonly dateOperation: HTMLInputElement | null = document.getElementById('date_operation') as HTMLInputElement;
    readonly commentOperation: HTMLTextAreaElement | null = document.getElementById('comment_operation') as HTMLTextAreaElement;
    private val: string = '0';
    readonly saveButton: HTMLAnchorElement | null = document.getElementById('save_btn') as HTMLAnchorElement;
    readonly cancelEditBtn: HTMLAnchorElement | null = document.getElementById('cancel_edit_btn') as HTMLAnchorElement;
    readonly period: string | null = '';
    readonly id: string | null = '';

    constructor(openNewRoute: OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        // проверяем, была ли сделана авторизация. Если  нет accessToken или refreshToken - открываем страницу login
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            this.openNewRoute('login');
            return;
        }

        if (this.debit_credit_link) {
            this.debit_credit_link.classList.add('active');
            this.debit_credit_link.classList.remove('link-dark');
        }


        const urlParams = new URLSearchParams(window.location.search);// получение параметров из URL
        if (this.id) this.id = urlParams.get('id');
        this.period = urlParams.get(PeriodDateType.period);
        if (this.period === PeriodType.interval) {
            this.period = urlParams.get(PeriodDateType.period) + '&' + PeriodDateType.dateFrom + '='
                + urlParams.get(PeriodDateType.dateFrom) + '&' + PeriodDateType.dateTo + '=' + urlParams.get(PeriodDateType.dateTo);
        }

        if (this.cancelEditBtn) this.cancelEditBtn.href = 'debit_credit?period=' + this.period;
        if (this.saveButton) this.saveButton.href = 'debit_credit?period=' + this.period;

        this.editOperation().then();
    }

    private async editOperation(): Promise<void> {
        const result: ResultType = await HttpUtils.request('/operations/' + this.id);
        if (result.error) return alert(' Возникла ошибка при запросе операции. Обратитесь в поддержку');
        if (result.redirect) return this.openNewRoute(ResultRedirect.login);

        const response: ResponseOperationType | DefaultResponseType = result.response;
        if ((response as DefaultResponseType).error || !response) {
            return alert(' Возникла ошибка при запросе операции. Обратитесь в поддержку');
        }
        this.showOperation(response as ResponseOperationType);
    }

    private showOperation(response: ResponseOperationType): void {
        // устанавливаем полученнай тип операции
        this.type = response.type;
        const selectCredit: HTMLOptionElement | null = document.getElementById('select_credit') as HTMLOptionElement;
        const selectDebit: HTMLOptionElement | null = document.getElementById('select_debit') as HTMLOptionElement;

        if (this.type === CategoriesType.expense) {
            selectCredit.selected = true;
        } else {
            selectDebit.selected = true;
        }
        // устанавливаем полученную категорию операции
        this.getCategory(response.type, response.category).then();
        // устанавливаем сумму
        this.val = response.amount.toString();
        if (this.amountOperation) {
            this.amountOperation.value = this.val + '$';
            this.amountOperation.addEventListener('focusin', () => {
                this.amountOperation!.type = 'number';
                this.amountOperation!.value = this.val;
            })
            this.amountOperation.addEventListener('focusout', () => {
                this.val = this.amountOperation!.value;
                this.amountOperation!.type = 'text';
                this.amountOperation!.value = this.val + '$';
            })
        }

        //устанавливаем дату
        if (this.dateOperation) {
            this.dateOperation.value = new Date(response.date).toISOString().split('T')[0];
            this.dateOperation.addEventListener('focusin', (): void => this.dateOperation!.classList.remove('no-icon'));
            this.dateOperation.addEventListener('focusout', (): void => this.dateOperation!.classList.add('no-icon'));
        }
        //устанавливаем комментарий
        if (this.commentOperation) this.commentOperation.value = response.comment;
        // обработчик кнопки Сохранить
        if (this.saveButton) this.saveButton.addEventListener('click', async (): Promise<void> => {
            // валидация полей
            let amountValid: boolean = this.validateForm(this.amountOperation);
            let dateValid: boolean = this.validateForm(this.dateOperation);
            let commentValid: boolean = this.validateForm(this.commentOperation);

            if (amountValid && dateValid && commentValid) {
                const result: ResultType = await HttpUtils.request('/operations/' + this.id, MethodType.put, true,
                    {
                        "type": this.type,
                        "amount": Number(this.val),
                        "date": (this.dateOperation as HTMLInputElement).value,
                        "comment": (this.commentOperation as HTMLTextAreaElement).value,
                        "category_id": Number((this.selectCategory as HTMLSelectElement).value)
                    });
                if (result.error) return alert(' Возникла ошибка при редактировании операции. Обратитесь в поддержку');
                if (result.redirect) return this.openNewRoute(ResultRedirect.login);

                const response: ResponseOperationType | DefaultResponseType = result.response;
                if ((response as DefaultResponseType).error || !response)
                    return alert(' Возникла ошибка при редактировании операции. Обратитесь в поддержку');
            }
        })
    }

    private validateForm(Element: HTMLTextAreaElement | HTMLInputElement | null): boolean {
        let isValid = true;
        if (Element) {
            if (Element.value && !(Element.value === '$')) {
                Element.classList.remove('is-invalid');
            } else {
                Element.classList.add('is-invalid');
                isValid = false;
            }
        }
        return isValid;
    }

    //запрос уже созданных категорий расходов
    private async getCategory(typeCategory:string, category:string):Promise<void> {
        const result:ResultType = await HttpUtils.request('/categories/' + typeCategory);

        if(result.error)return alert(' Возникла ошибка при запросе категорий. Обратитесь в поддержку');
        if (result.redirect) return this.openNewRoute(ResultRedirect.login);
             const response:Array<ResponseCategoryType> | DefaultResponseType= result.response;
        if ((response as DefaultResponseType) .error || !response) {
            return alert(' Возникла ошибка при запросе категорий. Обратитесь в поддержку');
        }
        for (let i:number = 0; i < (response as Array<ResponseCategoryType>).length; i++) {
            const option = new Option((response as Array<ResponseCategoryType>)[i].title,
                (response as Array<ResponseCategoryType>)[i].id.toString());
           if (this.selectCategory) this.selectCategory.add(option);
            if ((response as Array<ResponseCategoryType>)[i].title === category) option.selected = true;
        }
    }
}