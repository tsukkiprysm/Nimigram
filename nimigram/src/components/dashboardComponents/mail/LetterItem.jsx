import {useLetter} from "../../../contexts/LettersContext.jsx";
import {useEffect, useState} from "react";
import Pink from "../../../assets/pink-env.svg"
import Blue from "../../../assets/blue-env.svg"
import White from "../../../assets/white-env.svg"
import Red from "../../../assets/red-env.svg"
import {doc, getDoc, onSnapshot, updateDoc} from "firebase/firestore";
import {db} from "../../../firebase/firebase.js";
import Envelope from "./Envelope.jsx";
import {useNavigate} from "react-router-dom";

function LetterItem(props) {
    const [letterData, setLetterData] = useState(null);
    const [name, setName] = useState(null);
    const [opened, setOpened] = useState(null);

    const way = props.way

    useEffect(() => {
        return onSnapshot(
            doc(db, 'letters', props.id),
            (snapshot) => {
                if (snapshot.exists()) {
                    setLetterData(snapshot.data());
                    setOpened(snapshot.data().opened);
                } else {
                    setLetterData(null);
                    setOpened(null);
                }
            },
            (error) => console.log(error)
        )
    }, [props.id]);

    useEffect(() => {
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
    }, [letterData]); //está recriando o listener sempre que a carta muda

    //Outra forma de fazer o código acima:
    // const otherUid = way === 'sent' ? letterData?.addresse : letterData?.sender;
    // useEffect(() => {
    //     if (!otherUid) return;
    //     return onSnapshot(
    //         doc(db, 'users', otherUid),
    //         (snapshot) => setName(snapshot.data()?.name ?? 'Desconhecido'),
    //         (error) => console.log(error)
    //     );
    // }, [otherUid]); //Assim, só recria o listener quando muda o outro uid para a carta

    const navigate = useNavigate();

    const handleClick = async () => {
        navigate(`/carta/${props.id}`);
        if (way === 'received') {
            if (opened === 'true' || opened === null) return;
            try {
                await updateDoc(doc(db, 'letters', props.id),
                    {
                        opened: true
                    });
            } catch (error) {
                console.log(error);
            }
        }
    }

    return(
        <div className={'letter-display'}>
            <button className={'letter-button'} onClick={handleClick}>
                <Envelope
                    color={letterData === null ? 'white' : letterData.envelopeColor}
                    opened={opened}/>
            </button>
            <p>{name}</p>
            <p>{letterData === null ? '' : letterData.date.toDate().toLocaleDateString()}</p>
        </div>
    );
}

export default LetterItem;