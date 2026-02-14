import "./styles/bootstrap.css";
import './styles/style.css'
import './styles/adaptive.css'
import 'bootstrap';
import {Router} from "./router.ts";

class App {
    constructor() {
        new Router();
            }
}
(new App());