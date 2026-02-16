import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {MethodType} from "../../types/request-params.type";


export class Logout {
    readonly openNewRoute: OpenNewRouteType;
    constructor(openNewRoute:OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {// logout только если нет токина
             this.openNewRoute('/login');
             return;
        }

        this.logout().then();
    }


    private async logout():Promise<void> {

               await HttpUtils.request('/logout', MethodType.post,false, {
            refreshToken: AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)
        });


// удаляем данные из localStorage
        AuthUtils.removeAuthInfo();

        this.openNewRoute('/login');
    }

}
