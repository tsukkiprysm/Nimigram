import {useLetter} from "../../contexts/LettersContext.jsx";
import {useEffect} from "react";
import Pink from "../../assets/pink-env.svg"
import Blue from "../../assets/blue-env.svg"
import White from "../../assets/white-env.svg"
import Red from "../../assets/red-env.svg"

function UserSentMail(){
    const {sentLetters, lettersLoading} = useLetter();

    const getEnvelopeColor = (color) => {
        switch (color){
            case 'white':
                return White;
            case 'pink':
                return Pink;
            case 'blue':
                return Blue;
            case 'red':
                return Red;
        }
    }

    useEffect(() => {
        console.log(sentLetters)
    }, []);

    return(
        <div>
            {lettersLoading && <p>Carregando cartas...</p>}

            <div className={'friends-grid'}>
                {!lettersLoading && sentLetters.map((letter) => {
                    return(
                        <div key={letter.id}>
                            <img src={getEnvelopeColor(letter.color)} alt={'Envelope'}/>

                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default UserSentMail