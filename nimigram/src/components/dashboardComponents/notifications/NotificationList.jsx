import {useEffect, useState} from "react";
import {useAuth} from "../../../contexts/AuthContext.jsx";
import {db} from "../../../firebase/firebase.js";
import {collection, doc, getDoc, onSnapshot, query, where} from "firebase/firestore";
import Notification from "./Notification.jsx";

function NotificationList(){
    const {currentUser} = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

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
                setNotifications(notifs);
                setError('');
                setIsLoading(false);
            },
            (error) => {
                console.log(error);
                setError('Não foi possível carregar as solicitações.');
                setIsLoading(false);
            });
    }, [currentUser.uid]);

    return(
        <>
            {isLoading && <p>A carregar...</p>}

            {error && <p className={'form-error'}>{error}</p>}

            {!isLoading && !error && notifications.length === 0 &&
                <p>Não tens solicitações de amizade pendentes.</p>}

            {notifications.map((notification) => (
                <Notification
                    key={notification.id}
                    id={notification.id}
                    requesterUid={notification.requester}/>
            ))}
        </>
    );
}

export default NotificationList