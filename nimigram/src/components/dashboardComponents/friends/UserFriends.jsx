import FriendItem from "./FriendItem.jsx";
import {useFriendRequests} from "../../../contexts/FriendRequestsContext.jsx";
import {useNavigate} from "react-router-dom";

function UserFriends(){
    const {friends, friendsLoading, requestError} = useFriendRequests();

    const navigate = useNavigate();

    return(
        <>
            {friendsLoading && !requestError &&
                <div className={'dash-list-alerts'}>
                    <p>A carregar...</p>
                </div>}

            {requestError &&
                <div className={'dash-list-alerts'}>
                    <p>{requestError}</p>
                </div>}

            {!friendsLoading && !requestError && friends.length === 0 &&
                <div className={'dash-list-alerts'}>
                    <p>Ainda não tens amigos.</p>
                </div>}

            {!friendsLoading && !requestError && friends.length > 0 &&
                <div className={'friends-grid'}>
                    {!friendsLoading && friends.map((friend) => {
                        const goToProfile = () => navigate(`/perfil/${friend}`)
                        return (
                            <FriendItem key={friend} friend={friend} onclick={goToProfile}/>
                        );
                    })}
                </div>}
        </>
    );
}

export default UserFriends