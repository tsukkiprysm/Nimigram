import {auth, db} from "../firebase/firebase.js"
import {useAuth} from "./AuthContext.jsx";
import {useEffect, useState, createContext, useContext} from "react"
import {collection, doc, onSnapshot, query, where} from "firebase/firestore";

const LettersContext = createContext();

export function useLetter() {
    return useContext(LettersContext);
}

export function LettersProvider({children}) {
    const {currentUser} = useAuth();

    const [sentLetters, setSentLetterss] = useState(null);
    const [receivedLetters, setReceivedLetters] = useState(null);

    //serve para dependência do useEffects, garantindo que ele corre apenas quando o uid do user muda,
    //ou seja, quando o user loggado muda
    const uid = currentUser ? currentUser.uid : null;

    useEffect(() => {
        const lettersRef = collection(db, 'letters');

        const unsubscribeSent = onSnapshot(
            query(lettersRef, where('sender', '==', uid)),
            (snapshot) => setSentLetterss(snapshot.docs.map((d) => d.id)),
            (error) => {
                console.log(error);
                setSentLetterss([]); // um erro não deve bloquear a app
            }
        );

        const unsubscribeReceived = onSnapshot(
            query(lettersRef, where('addresse', '==', uid)),
            (snapshot) => setReceivedLetters(snapshot.docs.map((d) => d.id)),
            (error) => {
                console.log(error);
                setReceivedLetters([]);
            }
        );

        return () => {
            unsubscribeSent();
            unsubscribeReceived();
        };
    }, [uid]);

    const lettersLoading = uid !== null && (sentLetters === null || receivedLetters === null);

    const value = {
        sentLetters,
        receivedLetters,
        lettersLoading
    }

    return(
        <LettersContext.Provider value={value}>
            {!lettersLoading && children}
        </LettersContext.Provider>
    );
}