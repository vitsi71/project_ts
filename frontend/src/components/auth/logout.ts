import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {OpenNewRouteType} from "../../types/route.type";
import {MethodType, ResultRedirect} from "../../types/request-params.type";


export class Logout {
    readonly openNewRoute: OpenNewRouteType;
    constructor(openNewRoute:OpenNewRouteType) {
        this.openNewRoute = openNewRoute;

        this.logout().then();
    }


    private async logout():Promise<void> {

               await HttpUtils.request('/logout', MethodType.post,false, {
            refreshToken: AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)
        });


// удаляем данные из localStorage
        AuthUtils.removeAuthInfo();

        this.openNewRoute(ResultRedirect.login);
    }

}
