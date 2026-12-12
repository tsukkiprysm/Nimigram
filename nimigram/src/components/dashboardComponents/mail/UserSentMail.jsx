import {useLetter} from "../../../contexts/LettersContext.jsx";
import {useEffect, useState} from "react";
import LetterItem from "./LetterItem.jsx";

function UserSentMail(){
    const {sentLettersDesc, lettersLoading} = useLetter();

    const [order, setOrder] = useState('desc');

    const orderedLetters = order === 'asc' ? [...sentLettersDesc].reverse() : sentLettersDesc;

    useEffect(() => {
        console.log(sentLettersDesc)
    }, []);

    return(
        <>
            {lettersLoading &&
                <div className={'dash-list-alerts'}>
                    <p>A carregar...</p>
                </div>}

            {!lettersLoading && sentLettersDesc.length === 0 &&
                <div className={'dash-list-alerts'}>
                    <p>Ainda não enviaste nenhuma carta.</p>
                </div>}

            {!lettersLoading && sentLettersDesc.length > 0 && <div style={{overflow: 'auto'}}>
                <label className={'dash-list-select'}>
                    Ordenar:
                    <select value={order} onChange={(e) => setOrder(e.target.value)}>
                        <option value={'desc'}>mais recentes</option>
                        <option value={'asc'}>mais antigas</option>
                    </select>
                </label>
                <div className={'letters-grid'}>
                    {!lettersLoading && orderedLetters.map((letter) =>
                        <LetterItem
                            key={letter}
                            id={letter}
                            way={'sent'}/>
                    )}
                </div>
            </div>}
        </>
    );
}

export default UserSentMail