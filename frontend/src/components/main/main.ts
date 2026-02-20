import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import Chart, {ChartItem} from "chart.js/auto";
import {OpenNewRouteType} from "../../types/route.type";
import {PeriodDateType, PeriodType} from "../../types/period.type";
import {ResultRedirect, ResultType} from "../../types/request-params.type";
import {CategoriesType, ResponseOperationType} from "../../types/response-operation.type";
import {DefaultResponseType} from "../../types/default-response.type";


export class Main {
    readonly openNewRoute: OpenNewRouteType;

    readonly debitChart: Chart<'pie', never[], never> | null = null;
    readonly creditChart: Chart<'pie', never[], never> | null = null;

    readonly main_link: HTMLElement | null = document.getElementById('main_link');

    private period: string | null = '';
    private dateFrom: HTMLDataElement | null = document.getElementById('interval_date1') as HTMLDataElement;
    private dateTo: HTMLDataElement | null = document.getElementById('interval_date2') as HTMLDataElement;
    readonly today: HTMLInputElement | null = document.getElementById('today_btn') as HTMLInputElement;
    readonly week: HTMLInputElement | null = document.getElementById('week_btn') as HTMLInputElement;
    readonly month: HTMLInputElement | null = document.getElementById('month_btn') as HTMLInputElement;
    readonly year: HTMLInputElement | null = document.getElementById('year_btn') as HTMLInputElement;
    readonly all: HTMLInputElement | null = document.getElementById('all_btn') as HTMLInputElement;
    readonly intervalButton: HTMLInputElement | null = document.getElementById('interval_btn') as HTMLInputElement;


    constructor(openNewRoute: OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        // проверяем, была ли сделана авторизация. Если  нет accessToken или refreshToken - открываем страницу login
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            this.openNewRoute('login');
            return;
        }
        //построение диаграмм
        this.debitChart = this.initChart('debit-pie');
        this.creditChart = this.initChart('credit-pie');

        if (this.main_link) {
            this.main_link.classList.add('active');
            this.main_link.classList.remove('link-dark');
        }

        const urlParams = new URLSearchParams(window.location.search);// получение параметров из URL

        this.period = urlParams.get(PeriodDateType.period) ? urlParams.get((PeriodDateType.period)) : '';

        if (this.dateFrom && this.dateTo && this.intervalButton) {
            if (this.period === PeriodType.interval) {
                this.period = urlParams.get(PeriodDateType.period) + '&' + PeriodDateType.dateFrom + '=' + urlParams.get(PeriodDateType.dateFrom)
                    + '&' + PeriodDateType.dateTo + '=' + urlParams.get(PeriodDateType.dateTo);


                this.dateFrom.value = urlParams.get(PeriodDateType.dateFrom) ? new Date(urlParams.get(PeriodDateType.dateFrom) as string).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
                this.dateTo.value = urlParams.get(PeriodDateType.dateTo) ? new Date(urlParams.get(PeriodDateType.dateTo) as string).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

            }
            this.dateFrom.addEventListener('focusin', (): void => this.dateFrom!.classList.remove('no-icon'));

            this.dateTo.addEventListener('focusin', (): void => this.dateTo!.classList.remove('no-icon'));

            this.dateFrom.addEventListener('focusout', (): void => {
                this.dateFrom!.classList.add('no-icon');
                if (this.intervalButton && this.intervalButton.checked) {
                    this.intervalButton.click()
                }
            });
            this.dateTo.addEventListener('focusout', (): void => {
                this.dateTo!.classList.add('no-icon');
                if (this.intervalButton && this.intervalButton.checked) {
                    this.intervalButton.click()
                }
            });
            this.intervalButton.addEventListener('click', () => {
                this.period = PeriodType.interval + '&' + PeriodDateType.dateFrom + '=' + this.dateFrom!.value + '&' + PeriodDateType.dateTo + '=' + this.dateTo!.value;
                this.getOperations().then();
            });
        }


        if (this.today) this.today.addEventListener('click', (): void => {
            this.period = PeriodType.today;
            this.getOperations().then();
        });
        if (this.week) this.week.addEventListener('click', (): void => {
            this.period = PeriodType.week;
            this.getOperations().then();
        });
        if (this.month) this.month.addEventListener('click', (): void => {
            this.period = PeriodType.month;
            this.getOperations().then();

        });
        if (this.year) this.year.addEventListener('click', (): void => {
            this.period = PeriodType.year;
            this.getOperations().then();

        });
        if (this.all) this.all.addEventListener('click', (): void => {
            this.period = PeriodType.all;
            this.getOperations().then();
        });

        this.getOperations().then();
    }

// построение диаграммы
    private initChart(canvasId: string): Chart<'pie', never[], never> {

        return new Chart(
            document.getElementById(canvasId) as ChartItem,
            {
                type: 'pie',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Доходы',
                        data: [],
                        backgroundColor: [
                            this.getRandomColorRGB(),
                            this.getRandomColorRGB(),
                            this.getRandomColorRGB(),
                            this.getRandomColorRGB(),
                            'rgb(54, 162, 235)',
                            'rgb(255, 205, 86)',
                            'rgb(57,220,51)',
                            'rgb(225,50,196)',
                            'rgb(42,117,88)',
                            'rgb(248,2,22)'
                        ],
                        hoverOffset: 5
                    }]
                }
            }
        );
    }

    // запрос операций
    private async getOperations(): Promise<void> {

        const result: ResultType = await HttpUtils.request('/operations?' + PeriodDateType.period + '=' + this.period);
        if (result.error) return alert(' Возникла ошибка при запросе операций. Обратитесь в поддержку');
        if (result.redirect) return this.openNewRoute(ResultRedirect.login);

        const response: Array<ResponseOperationType> | DefaultResponseType = result.response;
        if ((response as DefaultResponseType).error || !response) {
            return alert(' Возникла ошибка при запросе операций. Обратитесь в поддержку');
        }
        this.showOperations(response as Array<ResponseOperationType>);
    }

//создание массивов операций по доходам и расходам
    private showOperations(response: Array<ResponseOperationType>) {
        const operationsDebit: Array<ResponseOperationType> = [];
        const operationsCredit: Array<ResponseOperationType> = [];

        for (let i: number = 0; i < response.length; i++) {
            let operation: ResponseOperationType | {} = {};
            (operation as ResponseOperationType)['category'] = response[i].category ? response[i].category : 'без категории';
            (operation as ResponseOperationType)['amount'] = response[i].amount;
            if (response[i].type === CategoriesType.income) {
                let categoryFind: ResponseOperationType | undefined = operationsDebit.find(item =>
                    item.category === (operation as ResponseOperationType).category);
                if (categoryFind) {
                    categoryFind.amount += (operation as ResponseOperationType).amount;
                } else {
                    operationsDebit.push(operation as ResponseOperationType);
                }
            } else {
                let categoryFind: ResponseOperationType | undefined = operationsCredit.find(item =>
                    item.category === (operation as ResponseOperationType).category);
                if (categoryFind) {
                    categoryFind.amount += (operation as ResponseOperationType).amount;
                } else {
                    operationsCredit.push(operation as ResponseOperationType);
                }
            }
        }

// Обновить диаграмму Доходы
        const debitInfo: HTMLElement | null = document.getElementById('debit_info');
        const debitCanvas: HTMLElement | null = document.getElementById('debit-pie');

        if (debitInfo && debitCanvas) {
            if (operationsDebit.length) {
                debitInfo.classList.add('d-none');
                debitCanvas.classList.remove('d-none');
            } else {
                debitInfo.classList.remove('d-none');
                debitCanvas.classList.add('d-none');
            }
        }

        this.changeData(operationsDebit, this.debitChart);

// Обновить диаграмму Расходы
        const creditInfo: HTMLElement | null = document.getElementById('credit_info');
        const creditCanvas: HTMLElement | null = document.getElementById('credit-pie');

        if (creditInfo && creditCanvas) {
            if (operationsCredit.length) {
                creditInfo.classList.add('d-none');
                creditCanvas.classList.remove('d-none');
            } else {
                creditInfo.classList.remove('d-none');
                creditCanvas.classList.add('d-none');
            }
        }

        this.changeData(operationsCredit, this.creditChart);
    }

// обновление диаграмм
    private changeData(initData: Array<ResponseOperationType>, diagram: Chart<'pie', never[], never> | null): void {
        let init_labels: any = [];
        let init_data: any = [];
        for (let i: number = 0; i < initData.length; i++) {
            init_labels.push((initData as Array<ResponseOperationType>)[i].category);
            init_data.push((initData as Array<ResponseOperationType>)[i].amount);
        }
        // Обновить метки
        if(diagram){
            diagram.data.labels = init_labels;
            // Обновить данные
            diagram.data.datasets[0].data = init_data;
            // Обновить диаграмму
            diagram.update();
        }

    }

//рандомайзер цветов для диаграммы
    private getRandomColorRGB(): string {
        const r: number = Math.floor((Math.random() + Math.random()) * 0.5 * 256); // Случайное значение от 0 до 255
        const g: number = Math.floor((Math.random() + Math.random()) * 0.5 * 256); // Случайное значение от 0 до 255
        const b: number = Math.floor((Math.random() + Math.random()) * 0.5 * 256); // Случайное значение от 0 до 255
        return `rgb(${r}, ${g}, ${b})`; // Возврат цвета в формате rgb(r, g, b)
    }

}