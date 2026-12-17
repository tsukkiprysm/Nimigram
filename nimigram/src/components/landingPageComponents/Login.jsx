import {useRef, useState} from "react";
import {login} from "../../firebase/auth.js";
import arrowBack from "../../assets/arrow_back.svg";
import ErrorPopup from "../ErrorPopup.jsx";

export default function Login(props) {
    const emailRef = useRef(null);
    const passwordRef = useRef(null);
    const [isSingingIn, setIsSingingIn] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!isSingingIn) {
            try {
                setError(null);
                setIsSingingIn(true);
                await login(emailRef.current.value, passwordRef.current.value);
                console.log('User logado!');
            } catch (error) {
                setError({
                    message: 'Não foi possível fazer login, erro: ' + error.code,
                    id: Date.now(), //salva a data como id do erro pra passar como key pra cada erro constar como novo
                });
            } finally {
                setIsSingingIn(false);
            }
        }
    }

    return(
        <>
            {error && <ErrorPopup key={error?.id} error={error} onClose={() => setError(null)} />}

            <div className={'back-arrow'}>
                <button style={{backgroundColor: 'transparent', padding: '0', border: 'none'}} onClick={() => props.goback()}>
                    <img src={arrowBack} alt={'Go back'}/>
                </button>
            </div>
            <div className={'landing-page-content'}>
                <h1>Login</h1>
                <form className={'auth-form'} onSubmit={handleSubmit}>
                    <label>
                        Email
                        <input
                            id={'email'}
                            type={'email'}
                            placeholder={'Insira seu email'}
                            required
                            ref={emailRef}
                        />
                    </label>
                    <label>
                        Senha
                        <input
                            id={'senha'}
                            type={'password'}
                            placeholder={'Insira sua senha'}
                            required
                            ref={passwordRef}
                        />
                    </label>
                    <button
                        disabled={isSingingIn}
                        className={'submit-login'}
                        type={'submit'}
                        value={'Entrar'}
                    >
                        {isSingingIn ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>
            </div>
        </>
    );
}