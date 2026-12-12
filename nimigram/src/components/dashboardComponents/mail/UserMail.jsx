import {useLetter} from "../../../contexts/LettersContext.jsx";
import {useEffect, useState} from "react";
import LetterItem from "./LetterItem.jsx";
import {useAuth} from "../../../contexts/AuthContext.jsx";

function UserMail(){
    const {receivedLettersDesc, lettersLoading} = useLetter();

    const [order, setOrder] = useState('desc');

    const orderedLetters = order === 'asc' ? [...receivedLettersDesc].reverse() : receivedLettersDesc;

    useEffect(() => {
        console.log(receivedLettersDesc)
    }, []);

    return(
        <>
            {lettersLoading &&
                <div className={'dash-list-alerts'}>
                    <p>A carregar...</p>
                </div>}

            {!lettersLoading && receivedLettersDesc.length === 0 &&
                <div className={'dash-list-alerts'}>
                    <p>Ainda não recebeste nenhuma carta.</p>
                </div>}

            {!lettersLoading && receivedLettersDesc.length > 0 && <div style={{overflow: 'auto'}}>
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
                            way={'received'}/>
                    )}
                </div>
            </div>}
        </>
    );
}

export default UserMail