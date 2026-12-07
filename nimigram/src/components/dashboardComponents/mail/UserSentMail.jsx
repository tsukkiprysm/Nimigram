import {useLetter} from "../../../contexts/LettersContext.jsx";
import {useEffect} from "react";
import LetterItem from "./LetterItem.jsx";

function UserSentMail(){
    const {sentLetters, lettersLoading} = useLetter();

    useEffect(() => {
        console.log(sentLetters)
    }, []);

    return(
        <div style={{overflow: 'auto'}}>
            {lettersLoading && <p>Carregando cartas...</p>}

            <div className={'letters-grid'}>
                {!lettersLoading && sentLetters.map((letter) =>
                    <LetterItem
                        key={letter}
                        id={letter}
                        way={'sent'}/>
                )}
            </div>
        </div>
    );
}

export default UserSentMail