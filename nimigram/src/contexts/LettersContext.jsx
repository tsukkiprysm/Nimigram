import {db} from "../firebase/firebase.js"
import {useAuth} from "./AuthContext.jsx";
import {useEffect, useState, createContext, useContext} from "react"
import {collection, doc, onSnapshot, query, where, orderBy, getDocs} from "firebase/firestore";

const LettersContext = createContext();

export function useLetter() {
    return useContext(LettersContext);
}

export function LettersProvider({children}) {
    const {uid} = useAuth();

    const [sentLettersDesc, setSentLettersDesc] = useState(null);
    const [receivedLettersDesc, setReceivedLettersDesc] = useState(null);
    const [newLetter, setNewLetter] = useState(false);

    //serve para dependência do useEffects, garantindo que ele corre apenas quando o uid do user muda,
    //ou seja, quando o user loggado muda

    useEffect(() => {
        const lettersRef = collection(db, 'letters');

        const unsubscribeSentDesc = onSnapshot(
            query(lettersRef, where('sender', '==', uid), orderBy('date', 'desc')),
            (snapshot) => {
                setSentLettersDesc(snapshot.docs.map((d) => d.id));
                console.log(sentLettersDesc);
            },
            (error) => {
                console.log(error);
                setSentLettersDesc([]); // um erro não deve bloquear a app
            }
        );

        const unsubscribeReceivedDesc = onSnapshot(
            query(lettersRef, where('addresse', '==', uid), orderBy('date', 'desc')),
            (snapshot) => {
                setReceivedLettersDesc(snapshot.docs.map((d) => d.id));
                setNewLetter(snapshot.docs.some((d) => d.data().opened === false));
            },
            (error) => {
                console.log(error);
                setReceivedLettersDesc([]);
                setNewLetter(false);
            }
        );

        return () => {
            unsubscribeSentDesc();
            unsubscribeReceivedDesc();
        };
    }, [uid]);

    const lettersLoading = uid !== null && (sentLettersDesc === null || receivedLettersDesc === null);

    const value = {
        sentLettersDesc,
        receivedLettersDesc,
        lettersLoading,
        newLetter
    }

    return(
        <LettersContext.Provider value={value}>
            {!lettersLoading && children}
        </LettersContext.Provider>
    );
}