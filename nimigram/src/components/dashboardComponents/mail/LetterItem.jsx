import {useLetter} from "../../../contexts/LettersContext.jsx";
import {useEffect, useState} from "react";
import Pink from "../../../assets/pink-env.svg"
import Blue from "../../../assets/blue-env.svg"
import White from "../../../assets/white-env.svg"
import Red from "../../../assets/red-env.svg"
import {doc, onSnapshot} from "firebase/firestore";
import {db} from "../../../firebase/firebase.js";
import Envelope from "./Envelope.jsx";
import {useNavigate} from "react-router-dom";

function LetterItem(props) {
    const [letterData, setLetterData] = useState(null);
    const [name, setName] = useState(null);

    const way = props.way

    useEffect(() => {
        return onSnapshot(
            doc(db, 'letters', props.id),
            (snapshot) => {
                snapshot.exists() ? setLetterData(snapshot.data()) : null
            },
            (error) => console.log(error)
        )
    }, []);

    useEffect(() => {
        console.log(letterData);
        if (letterData !== null) {
            if (way === 'sent') {
                return onSnapshot(
                    doc(db, 'users', letterData.addresse),
                    (snapshot) => {
                        snapshot.exists() ? setName(snapshot.data().name) : null;
                        console.log(snapshot.data().name)
                    },
                    (error) => console.log(error)
                )
            }

            if (way === 'received') {
                return onSnapshot(
                    doc(db, 'users', letterData.sender),
                    (snapshot) => {
                        snapshot.exists() ? setName(snapshot.data().name) : null;
                        console.log(snapshot.data().name)
                    },
                    (error) => console.log(error)
                )
            }
        }
    }, [letterData]);

    const navigate = useNavigate();

    return(
        <div className={'letter-display'}>
            <button className={'letter-button'} onClick={() => navigate(`/carta/${props.id}`)}>
                <Envelope color={letterData === null ? 'white' : letterData.envelopeColor}/>
            </button>
            <p>{name}</p>
            <p>{letterData === null ? '' : letterData.date.toDate().toLocaleDateString()}</p>
        </div>
    );
}

export default LetterItem;