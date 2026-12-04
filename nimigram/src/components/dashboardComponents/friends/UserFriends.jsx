import FriendItem from "./FriendItem.jsx";
import {useFriendRequests} from "../../../contexts/FriendRequestsContext.jsx";

function UserFriends(){
    const {friends, friendsLoading, requestError} = useFriendRequests();

    return(
        <div>
            {friendsLoading && !requestError && <p>A carregar...</p>}

            {requestError && <p className={'form-error'}>{requestError}</p>}

            {!friendsLoading && !requestError && friends.length === 0 && <p>Ainda não tens amigos.</p>}

            <div className={'friends-grid'}>
                {friends.map((friend) => (
                    <FriendItem key={friend} friend={friend}/>
                ))}
            </div>
        </div>
    );
}

export default UserFriends