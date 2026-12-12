import {useEffect, useState} from "react";
import {useAuth} from "../../../contexts/AuthContext.jsx";
import {db} from "../../../firebase/firebase.js";
import {collection, doc, getDoc, onSnapshot, query, where} from "firebase/firestore";
import Notification from "./Notification.jsx";
import {useFriendRequests} from "../../../contexts/FriendRequestsContext.jsx";

function NotificationList(){
    const {pendingRequests, requestsLoading, requestError} = useFriendRequests();

    return(
        <>
            {requestsLoading &&
                <div className={'dash-list-alerts'}>
                    <p>A carregar...</p>
                </div>}

            {requestError &&
                <div className={'dash-list-alerts'}>
                    <p>{requestError}</p>
                </div>}

            {!requestsLoading && !requestError && pendingRequests.length === 0 &&
                <div className={'dash-list-alerts'}>
                    <p>Não tens notificações.</p>
                </div>}

            {!requestsLoading && !requestError && pendingRequests.length > 0 &&
                <div style={{overflow: 'auto'}}>
                    {pendingRequests.map((notification) => (
                        <Notification
                            key={notification.id}
                            id={notification.id}
                            requesterUid={notification.requester}/>
                    ))}
                </div>}
        </>
    );
}

export default NotificationList