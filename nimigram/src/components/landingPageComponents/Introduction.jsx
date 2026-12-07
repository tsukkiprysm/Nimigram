import {loginGoogle} from "../../firebase/auth.js";
import GoogleSVG from "../../assets/google-wordmark.svg"

export default function Introduction(props) {
    return(
        <div className={'landing-page-content'}>
            <p className={'intro-text'}>
                O Nimigram é uma alternativa ao imediatismo social da vida moderna. Aqui, adotamos um meio tradicional de comunicação à distância, e o reconfiguramos para o meio digital.
            </p>
            <div className={'intro-buttons-container'}>
                <button className={'highlight-button'} onClick={props.login}>Login</button>
                <button className={'create-account-button'} onClick={props.create}>Criar conta</button>
                <hr className={'intro-buttons-divider'}></hr>
                <button className={'google-button'} onClick={loginGoogle}>Entrar com o <img src={GoogleSVG} alt={'Google SVG'}/></button>
            </div>
        </div>
    );
}