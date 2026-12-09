import {useLetter} from "../../../contexts/LettersContext.jsx";
import {useEffect} from "react";
import LetterItem from "./LetterItem.jsx";
import {useAuth} from "../../../contexts/AuthContext.jsx";

function UserMail(){
    const {uid} = useAuth()
    const {receivedLetters, lettersLoading} = useLetter();

    useEffect(() => {
        console.log(receivedLetters)
    }, []);

    return(
        <div style={{overflow: 'auto'}}>
            {lettersLoading && <p>Carregando cartas...</p>}

            <div className={'letters-grid'}>
                {!lettersLoading && uid && receivedLetters.map((letter) =>
                    <LetterItem
                        key={letter}
                        id={letter}
                        way={'received'}/>
                )}
            </div>
        </div>
    );
}

export default UserMail