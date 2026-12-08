import {useRef, useState} from "react";
import {Navigate, Link} from "react-router-dom";
import {login} from "../../firebase/auth.js";
import {useAuth} from "../../contexts/AuthContext.jsx";
import arrowBack from "../../assets/arrow_back.svg";

export default function Login(props) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSingingIn, setIsSingingIn] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!isSingingIn) {
            try {
                setError('');
                setIsSingingIn(true);
                await login(email, password);
            } catch (error) {
                setError('Não foi possível fazer login, erro: ' + error.code);
            } finally {
                console.log('User logado!');
                setIsSingingIn(false);
            }
        }
    }

    return(
        <>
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
                    {error && <p>{error}</p>}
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