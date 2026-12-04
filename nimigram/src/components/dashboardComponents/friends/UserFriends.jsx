import {useEffect, useState} from "react";
import {useAuth} from "../../../contexts/AuthContext.jsx";
import {db} from "../../../firebase/firebase.js";
import {collection, onSnapshot, query, where} from "firebase/firestore";
import FriendItem from "./FriendItem.jsx";

function UserFriends(){
    const {currentUser} = useAuth();

    // Uids dos amigos, vindos de dois sítios: dos pedidos aprovados que eu enviei
    // (o amigo é o "requested") e dos que recebi (o amigo é o "requester").
    // null = ainda a carregar
    const [sentFriendUids, setSentFriendUids] = useState(null);
    const [receivedFriendUids, setReceivedFriendUids] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const requestsRef = collection(db, 'friendRequests');

        // Duas igualdades em campos diferentes não precisam de índice composto
        const sentQuery = query(requestsRef,
            where('requester', '==', currentUser.uid),
            where('state', '==', 'approved'));

        const receivedQuery = query(requestsRef,
            where('requested', '==', currentUser.uid),
            where('state', '==', 'approved'));

        const handleError = (error) => {
            console.log(error);
            setError('Não foi possível carregar os amigos.');
        }

        const unsubscribeSent = onSnapshot(
            sentQuery,
            (snapshot) => {
                setSentFriendUids(snapshot.docs.map((docSnap) => docSnap.data().requested));
            },
            handleError
        );

        const unsubscribeReceived = onSnapshot(
            receivedQuery,
            (snapshot) => {
                setReceivedFriendUids(snapshot.docs.map((docSnap) => docSnap.data().requester));
            },
            handleError
        );

        // São dois ouvintes, por isso a limpeza cancela os dois
        return () => {
            unsubscribeSent();
            unsubscribeReceived();
        };
    }, [currentUser.uid]);

    const isLoading = sentFriendUids === null || receivedFriendUids === null;

    // Junta as duas listas. O Set remove repetidos (se os dois se enviaram pedidos aprovados, o amigo só aparece uma vez)
    const friendUids = [...new Set([...(sentFriendUids ?? []), ...(receivedFriendUids ?? [])])];

    return(
        <div>
            {isLoading && !error && <p>A carregar...</p>}

            {error && <p className={'form-error'}>{error}</p>}

            {!isLoading && !error && friendUids.length === 0 && <p>Ainda não tens amigos.</p>}

            <div className={'friends-grid'}>
                {friendUids.map((friendUid) => (
                    <FriendItem key={friendUid} friendUid={friendUid}/>
                ))}
            </div>
        </div>
    );
}

export default UserFriends