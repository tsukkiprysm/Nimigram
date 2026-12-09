import {useEffect, useRef, useState} from "react";
import {Navigate, Link} from "react-router-dom";
import {login} from "../../firebase/auth.js";
import {useAuth} from "../../contexts/AuthContext.jsx";
import arrowBack from "../../assets/arrow_back.svg";
import ErrorPopup from "../ErrorPopup.jsx";

export default function Login(props) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSingingIn, setIsSingingIn] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!isSingingIn) {
            try {
                setError(null);
                setIsSingingIn(true);
                await login(email, password);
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

            <div className={'back-arrow'} style={{width: '100%', textAlign: 'left'}}>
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
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </label>
                    <label>
                        Senha
                        <input
                            id={'senha'}
                            type={'password'}
                            placeholder={'Insira sua senha'}
                            required
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </label>
                    <button
                        disabled={isSingingIn}
                        className={'submit-login'}
                        type={'submit'}
                        value={'Entrar'}
                    >
                        Entrar
                    </button>
                </form>
            </div>
        </>
    );
}