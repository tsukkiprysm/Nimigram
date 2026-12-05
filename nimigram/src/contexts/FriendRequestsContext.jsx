import {useEffect, useState, createContext, useContext} from "react"
import {collection, doc, onSnapshot, query, where} from "firebase/firestore";
import {db} from "../firebase/firebase.js";
import {useAuth} from "./AuthContext.jsx";

const FriendRequestContext = createContext();

export function useFriendRequests() {
    return useContext(FriendRequestContext);
}

export function FriendRequestsProvider({children}) {
    const {currentUser} = useAuth();

    const [sentFriends, setSentFriends] = useState(null);
    const [receivedFriends, setReceivedFriends] = useState(null);
    const [pendingRequests, setPendingRequests] = useState(null);
    const [requestError, setRequestError] = useState('');

    useEffect(() => {
        const requestsRef = collection(db, 'friendRequests');

        // Duas igualdades em campos diferentes não precisam de índice composto
        const sentRequests = query(requestsRef,
            where('requester', '==', currentUser.uid),
            where('state', '==', 'approved'));

        const receivedRequests = query(requestsRef,
            where('requested', '==', currentUser.uid),
            where('state', '==', 'approved'));

        const handleError = (error) => {
            console.log(error);
            setRequestError('Não foi possível carregar os amigos.');
        }

        const unsubscribeSent = onSnapshot(
            sentRequests,
            (snapshot) => {
                setSentFriends(snapshot.docs.map((docSnap) => docSnap.data().requested));
            },
            handleError
        );

        const unsubscribeReceived = onSnapshot(
            receivedRequests,
            (snapshot) => {
                setReceivedFriends(snapshot.docs.map((docSnap) => docSnap.data().requester));
            },
            handleError
        );

        // São dois ouvintes, por isso a limpeza cancela os dois
        return () => {
            unsubscribeSent();
            unsubscribeReceived();
        };
    }, [currentUser.uid]);

    useEffect(() => {

        const pendingQuery = query(
            collection(db, 'friendRequests'),
            where('requested', '==', currentUser.uid),
            where('state', '==', 'pending')
        );

        return onSnapshot(pendingQuery,
            (snapshot) => {
                const notifs = snapshot.docs.map((docSnap) => {
                    const data = docSnap.data();
                    return {id: docSnap.id, requester: data.requester, requested: data.requested}
                });
                setPendingRequests(notifs);
                setRequestError('');
            },
            (error) => {
                console.log(error);
                setRequestError('Não foi possível carregar as solicitações.');
            });
    }, [currentUser.uid]);

    const friendsLoading = sentFriends === null || receivedFriends === null;

    const requestsLoading = pendingRequests === null

    // Junta as duas listas. O Set remove repetidos (se os dois se enviaram pedidos aprovados, o amigo só aparece uma vez)
    const friends = [...new Set([...(sentFriends ?? []), ...(receivedFriends ?? [])])];

    const value = {
        friends,
        friendsLoading,
        requestError,
        pendingRequests,
        requestsLoading
    }

    return(
        <FriendRequestContext.Provider value={value}>
            {!friendsLoading && children}
        </FriendRequestContext.Provider>
    );
}