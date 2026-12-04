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

    useEffect(() => {
        const lettersRef = collection(db, 'letters');

        // Duas igualdades em campos diferentes não precisam de índice composto
        const sentLetters = query(lettersRef,
            where('sender', '==', currentUser.uid));

        const receivedLetters = query(lettersRef,
            where('addresse', '==', currentUser.uid));

        const unsubscribeSent = onSnapshot(
            sentLetters,
            (snapshot) => {
                setSentLetterss(snapshot.docs.map((docSnap) => docSnap.data()));
            },
            (error) => {
                console.log(error);
            });

        const unsubscribeReceived = onSnapshot(
            receivedLetters,
            (snapshot) => {
                setReceivedLetters(snapshot.docs.map((docSnap) => docSnap.data()));
            },
            (error) => {
                console.log(error);
            });

        // São dois ouvintes, por isso a limpeza cancela os dois
        return () => {
            unsubscribeSent();
            unsubscribeReceived();
        };
    });

    const lettersLoading = sentLetters === null || receivedLetters === null;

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