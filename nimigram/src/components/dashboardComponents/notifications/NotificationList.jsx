import {useEffect, useState} from "react";
import {useAuth} from "../../../contexts/AuthContext.jsx";
import {db} from "../../../firebase/firebase.js";
import {collection, doc, getDoc, onSnapshot, query, where} from "firebase/firestore";
import Notification from "./Notification.jsx";
import {useFriendRequests} from "../../../contexts/FriendRequestsContext.jsx";

function NotificationList(){
    const {pendingRequests, requestsLoading, requestError} = useFriendRequests();

    return(
        <div style={{overflow: 'auto'}}>
            {requestsLoading && <p>A carregar...</p>}

            {requestError && <p className={'form-error'}>{requestError}</p>}

            {!requestsLoading && !requestError && pendingRequests.length === 0 &&
                <p>Não tens solicitações de amizade pendentes.</p>}

            {pendingRequests.map((notification) => (
                <Notification
                    key={notification.id}
                    id={notification.id}
                    requesterUid={notification.requester}/>
            ))}
        </div>
    );
}

export default NotificationList