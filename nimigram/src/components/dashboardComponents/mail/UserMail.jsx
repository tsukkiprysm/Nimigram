import {useLetter} from "../../../contexts/LettersContext.jsx";
import {useEffect} from "react";
import LetterItem from "./LetterItem.jsx";

function UserMail(){
    const {receivedLetters, lettersLoading} = useLetter();

    useEffect(() => {
        console.log(receivedLetters)
    }, []);

    return(
        <div style={{overflow: 'auto'}}>
            {lettersLoading && <p>Carregando cartas...</p>}

            <div className={'letters-grid'}>
                {!lettersLoading && receivedLetters.map((letter) =>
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