import FriendItem from "./FriendItem.jsx";
import {useFriendRequests} from "../../../contexts/FriendRequestsContext.jsx";
import {useNavigate} from "react-router-dom";

function UserFriends(){
    const {friends, friendsLoading, requestError} = useFriendRequests();

    const navigate = useNavigate();

    return(
        <div style={{overflow: 'auto'}}>
            {friendsLoading && !requestError && <p>A carregar...</p>}

            {requestError && <p className={'form-error'}>{requestError}</p>}

            {!friendsLoading && !requestError && friends.length === 0 && <p>Ainda não tens amigos.</p>}

            <div className={'friends-grid'}>
                {!friendsLoading && friends.map((friend) => {
                    const goToProfile = () => navigate(`/perfil/${friend}`)
                    return (
                        <FriendItem key={friend} friend={friend} onclick={goToProfile}/>
                    );
                })}
            </div>
        </div>
    );
}

export default UserFriends