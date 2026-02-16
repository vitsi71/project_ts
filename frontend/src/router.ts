import {Login} from "./components/auth/login";
import {SignUp} from "./components/auth/sign-up";
import {Credit} from "./components/credit/credit";
import {Credit_add} from "./components/credit/credit_add";
import {Credit_edit} from "./components/credit/credit_edit";
import {Debit} from "./components/debit/debit";
import {Debit_edit} from "./components/debit/debit_edit";
import {Debit_add} from "./components/debit/debit_add";
import {Debit_credit} from "./components/debit-credit/debit_credit";
import {Item_create} from "./components/debit-credit/item_create";
import {Item_edit} from "./components/debit-credit/item_edit";
import {Main} from "./components/main/main";
import {Logout} from "./components/auth/logout";
import {Layout} from "./components/main/layout";
import {RouteType} from "./types/route.type";

export class Router {

    readonly titlePageElement: HTMLElement | null;
    readonly contentPageElement: HTMLElement | null;
    private routes: RouteType[];

    constructor() {

        this.titlePageElement = document.getElementById('title');
        this.contentPageElement = document.getElementById('content');

        this.initEvents();
        this.routes = [

            {
                route: '/',
                title: 'Главная',
                filePathTemplate: '/templates/pages/main.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Main(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/login',
                title: 'Авторизация',
                filePathTemplate: '/templates/pages/auth/login.html',
                load: () => {
                    new Login(this.openNewRoute.bind(this));
                },
            },

            {
                route: '/sign-up',
                title: 'Регистрация',
                filePathTemplate: '/templates/pages/auth/sign-up.html',
                load: () => {
                    new SignUp(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/debit',
                title: 'Доходы',
                filePathTemplate: '/templates/pages/debit/debit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Debit(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/debit_add',
                title: 'Создание категории доходов',
                filePathTemplate: '/templates/pages/debit/debit_add.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Debit_add(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/debit_edit',
                title: 'Редактирование категории доходов',
                filePathTemplate: '/templates/pages/debit/debit_edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Debit_edit(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/credit',
                title: 'Расходы',
                filePathTemplate: '/templates/pages/credit/credit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Credit(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/credit_add',
                title: 'Создание категории расходов',
                filePathTemplate: '/templates/pages/credit/credit_add.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Credit_add(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/credit_edit',
                title: 'Редактирование категории расходов',
                filePathTemplate: '/templates/pages/credit/credit_edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Credit_edit(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/debit_credit',
                title: 'Доходы и расходы',
                filePathTemplate: '/templates/pages/debit-credit/debit_credit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Debit_credit(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/item_create',
                title: 'Создание дохода/расхода',
                filePathTemplate: '/templates/pages/debit-credit/item_create.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Item_create(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/item_edit',
                title: 'Редактирование дохода/расхода',
                filePathTemplate: '/templates/pages/debit-credit/item_edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Item_edit(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/logout',
                load: () => {
                    new Logout(this.openNewRoute.bind(this));
                },
            },
        ]
    }

    // инициализация при запуске приложения или переходе по страницам
    private initEvents():void {
        window.addEventListener('DOMContentLoaded', this.activateRoute.bind(this));
        window.addEventListener('popstate', this.activateRoute.bind(this));
        document.addEventListener('click', this.clickHandler.bind(this));
    }

// при клике на ссылки меняет только наполнение страницы без перезагрузки
   private async clickHandler(e:any):Promise<void> {
        // console.log(e.target); // показывает элемент на каторый было нажатие
        let element:HTMLLinkElement|null = null;
        //  e.target.nodeName возвращает имя тега на которыйбыл click ( в данном случае <a>)
        if (e.target.nodeName === 'A') {
            element = e.target;
        } else if (e.target.parentNode.nodeName === 'A') {
            element = e.target.parentNode;
        }
        if (element) {
            e.preventDefault(); // отменяет действие по умолчанию(в данном случае не обрабатывается click

            const currentRoute:string = window.location.pathname;//возвращает путь, следующий за именем домена в текущем URL-адресе
            const url:string = element.href.replace(window.location.origin, '');//заменяем в ссылке начало на ""
            if (!url || (currentRoute === url.replace('#', '')) || url.startsWith('javascript:void(0)')) {  //startsWith - проверяет, начинается ли строка с указанной подстроки
                return;
            }
            await this.openNewRoute(url);
        }
    }

    // открвтие страницы по ссылке
    private async openNewRoute(url:string):Promise<void> {
        history.pushState({}, '', url);// позволяет изменить URL без перезагрузки и добавить новую запись в историю браузера
        await this.activateRoute();
    }

   private async activateRoute():Promise<void> {
        // определяем открытую страницу
        const urlRoute:string = window.location.pathname;//возвращает путь, следующий за именем домена в текущем URL-адресе
        const newRoute:RouteType|undefined = this.routes.find((item:RouteType):boolean => item.route === urlRoute);//ищем соответствующий route

        if (newRoute) {
            if (newRoute.title && this.titlePageElement) {
                this.titlePageElement.innerText = newRoute.title + ' | Фронтенд проект на JS';
            }
            // Собираем index.html страницу
            if (newRoute.filePathTemplate) {

                let contentBlock:HTMLElement|null = this.contentPageElement; // определяем место вставки HTML кода в шаблоне index.html
                if (newRoute.useLayout && this.contentPageElement) {
                    // ищем и вставляем текст HTML страницы useLayout в index.html
                    this.contentPageElement.innerHTML = await fetch(newRoute.useLayout).then((response:Response):Promise<string> => response.text());
                    // на полученной странице ищем место для следующей вставки кода
                    contentBlock = document.getElementById('content-layout');
                    new Layout(this.openNewRoute);
                }
                // ищем и вставляем основной текст HTML открываемой страницы из filePathTemplate в index.html
                if(contentBlock)
                contentBlock.innerHTML = await fetch(newRoute.filePathTemplate).then((response:Response):Promise<string>  => response.text());
                //
            }
            //
            // выполняем скрипт, необходимый для работы данной страницы
            if (newRoute.load && typeof newRoute.load === 'function') {
                newRoute.load();
            }

        } else {
            // если route не найден
            history.pushState({}, '', '/');// позволяет изменить URL без перезагрузки и добавить новую запись в историю браузера
            await this.activateRoute();
        }
    }
}