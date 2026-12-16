import {useEffect, useState, createContext, useContext, useMemo} from "react"
import {collection, doc, onSnapshot, query, where} from "firebase/firestore";
import {db} from "../firebase/firebase.js";
import {useAuth} from "./AuthContext.jsx";

const FriendRequestContext = createContext();

export function useFriendRequests() {
    return useContext(FriendRequestContext);
}

//preciso fazer com que atualize quando um amigo for removido
export function FriendRequestsProvider({children}) {
    const {currentUser} = useAuth();

    const [sentFriends, setSentFriends] = useState(null);
    const [receivedFriends, setReceivedFriends] = useState(null);
    const [pendingRequests, setPendingRequests] = useState(null);
    const [requestError, setRequestError] = useState('');

    const uid = currentUser ? currentUser.uid : null;

    const friends = useMemo(
        () => [...new Set([...(sentFriends ?? []), ...(receivedFriends ?? [])])],
        [sentFriends, receivedFriends]
    );

    useEffect(() => {
        const requestsRef = collection(db, 'friendRequests');

        if (!uid) return
        const sentRequests = query(requestsRef,
            where('requester', '==', uid),
            where('state', '==', 'approved'));

        const receivedRequests = query(requestsRef,
            where('requested', '==', uid),
            where('state', '==', 'approved'));

        const handleError = (error) => {
            console.log(error);
            setRequestError('Não foi possível carregar os amigos.');
            setSentFriends([]);
            setReceivedFriends([]);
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
    }, [uid]);

    useEffect(() => {
        if(!uid) return;
        const pendingQuery = query(
            collection(db, 'friendRequests'),
            where('requested', '==', uid),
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
                setPendingRequests(null);
            });
    }, [uid]);

    const friendsLoading = uid !== null && (sentFriends === null || receivedFriends === null);

    const requestsLoading = pendingRequests === null

    console.log(pendingRequests)

    const newNotifs = pendingRequests && pendingRequests.length > 0 ? true : false;

    const value = {
        uid,
        friends,
        friendsLoading,
        requestError,
        pendingRequests,
        requestsLoading,
        newNotifs
    }

    return(
        <FriendRequestContext.Provider value={value}>
            {!friendsLoading && children}
        </FriendRequestContext.Provider>
    );
}