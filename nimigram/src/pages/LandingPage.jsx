import {startTransition, useState, ViewTransition} from "react";
import Welcome from "../components/landingPageComponents/Welcome.jsx";
import Introduction from "../components/landingPageComponents/Introduction.jsx";
import Login from "../components/landingPageComponents/Login.jsx";
import CreateAccount from "../components/landingPageComponents/CreateAccount.jsx";
import {useAuth} from "../contexts/AuthContext.jsx";
import {Navigate} from "react-router-dom";
import CompleteProfile from "../components/landingPageComponents/CompleteProfile.jsx";

function LandingPage() {
    const {userLoggedIn, userProfile, profileLoading} = useAuth();

    //console.log('UserProfile lp: ' + userProfile);
    //console.log('ProfileLoading lp: ' + profileLoading);
    //console.log('UserLoggedIn lp: ' + userLoggedIn);

    //content salvo como string para depois ser usado para a comparação do switch
    const [content, setContent] = useState('welcome');

    //função renderContent que usa um switch para decidir qual componente mostrar
    const renderContent = () => {
        if(userLoggedIn && !profileLoading && !userProfile) {
            return <ViewTransition enter={"slide-in"} exit={"slide-out"} default={"none"}>
                <CompleteProfile
                    goback={() => startTransition(() => setContent('welcome'))}/>
            </ViewTransition>
        }

        switch (content) {
            case 'welcome':
                return <ViewTransition key={content} enter="slide-in" exit="slide-out" default="none">
                    <Welcome intro={() => startTransition(() => setContent('introduction'))}/>
                </ViewTransition>
            case 'introduction':
                return <ViewTransition key={content} enter="slide-in" exit="slide-out" default="none">
                    <Introduction
                        login={() => startTransition(() => setContent('login'))}
                        create={() => startTransition(() => setContent('create'))}/>
                </ViewTransition>
            case 'login':
                return <ViewTransition key={content} enter="slide-in" exit="slide-out" default="none">
                    <Login
                        goback={() => startTransition(() => setContent('introduction'))}/>
                </ViewTransition>
            case 'create':
                return <ViewTransition key={content} enter="slide-in" exit="slide-out" default="none">
                    <CreateAccount
                        goback={() => startTransition(() => setContent('introduction'))}/>
                </ViewTransition>
            default:
                return null;
        }
    }

    return(
        <>
            {/*Manda o utilizador para o dashboard caso já esteja logado e tenha perfil*/}
            {/*userLoggedIn && !userProfile && <p>Carregando...</p>*/}
            {userLoggedIn && userProfile && (<Navigate to={'/dashboard'} replace={true}/>)}
            <section id={'landing-page-section'}>
                {renderContent()}
            </section>
        </>
    );
}

export default LandingPage