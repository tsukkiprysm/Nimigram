import {useRef, useState} from "react";
import {createUser} from "../../firebase/auth.js";
import {useAuth} from "../../contexts/AuthContext.jsx";
import arrowBack from "../../assets/arrow_back.svg";
import ErrorPopup from "../ErrorPopup.jsx";

export default function CreateAccount(props) {
    const {userLoggedIn} = useAuth();

    const emailRef = useRef('');
    const passwordRef = useRef('');
    const confirmPasswordRef = useRef('');
    const [isCreatingAccount, setIsCreatingAccount] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log(emailRef.current);
        console.log(passwordRef.current);
        console.log(confirmPasswordRef.current);

        if (passwordRef.current !== confirmPasswordRef.current) {
            return setError({
                message: 'As senhas não são iguais.',
                id: Date.now()
            });
        }

        if (passwordRef.current.length < 6) {
            return setError({
                message: 'A senha deve ter no mínimo 6 caracteres',
                id: Date.now()
            });
        }

        if(!isCreatingAccount) {
            try {
                setError('');
                setIsCreatingAccount(true);
                await createUser(emailRef.current, passwordRef.current);
            } catch (error) {
                console.log(error)
                setError({
                    message: 'Não foi possível criar a conta. ' + error.code,
                    id: Date.now()
                });
            }
        }

        setIsCreatingAccount(false);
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
                <h1>Criar conta</h1>
                <form className={'auth-form'} onSubmit={handleSubmit}>
                    <label>
                        Email
                        <input
                            ref={emailRef}
                            id={'email'}
                            type={'email'}
                            placeholder={'Insira seu email'}
                            onChange={(e) => emailRef.current = e.target.value}
                        />
                    </label>
                    <label>
                        Senha
                        <input
                            ref={passwordRef}
                            id={'senha'}
                            type={'password'}
                            placeholder={'Insira sua senha'}
                            onChange={(e) => passwordRef.current = e.target.value}
                        />
                    </label>
                    <label>
                        Confirme sua senha
                        <input
                            ref={confirmPasswordRef}
                            id={'confirmarSenha'}
                            type={'password'}
                            placeholder={'Confirme sua senha'}
                            onChange={(e) => confirmPasswordRef.current = e.target.value}
                        />
                    </label>
                    <button
                        disabled={isCreatingAccount}
                        className={'submit-login'}
                        type={'submit'}
                        value={'Criar conta'}
                    >
                        {isCreatingAccount ? 'Criando a conta...' : 'Criar conta'}
                    </button>
                </form>
            </div>
        </>
    );
}