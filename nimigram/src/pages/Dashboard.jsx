import ProfileButton from "../components/ProfileButton.jsx";
import DashboardListing from "../components/dashboardComponents/DashboardListing.jsx";
import Navbar from "../components/Navbar.jsx";
import {useState, ViewTransition, startTransition} from "react";
import UserMail from "../components/dashboardComponents/mail/UserMail.jsx";
import UserSentMail from "../components/dashboardComponents/mail/UserSentMail.jsx";
import UserFriends from "../components/dashboardComponents/friends/UserFriends.jsx";
import NotificationList from "../components/dashboardComponents/notifications/NotificationList.jsx";
import AddFriendModal from "../components/dashboardComponents/friends/AddFriendModal.jsx";
import useIsMobile from "../components/useIsMobile.js";
import {LettersProvider, useLetter} from "../contexts/LettersContext.jsx";
import {Navigate} from "react-router-dom";
import {useAuth} from "../contexts/AuthContext.jsx";
import {useFriendRequests} from "../contexts/FriendRequestsContext.jsx";


export default function Dashboard() {
    const {uid, userLoggedIn, profileLoading} = useAuth();
    const {friendsLoading} = useFriendRequests();

    const [list, setList] = useState(<UserMail/>);
    const [listName, setListName] = useState("Meu correio");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const isMobile = useIsMobile();

    const handleChangeToUserMail = () => {
        startTransition(() => {
            setList(l => <UserMail/>);
            setListName(ln => "Meu correio");
        })
    }

    const handleChangeToUserSentMail = () => {
        startTransition(() => {
            setList(l => <UserSentMail/>);
            setListName(ln => "Meu correio enviado");
        })
    }

    const handleChangeToUserFriends = () => {
        startTransition(() => {
            setList(l => <UserFriends/>);
            setListName(ln => "Meus amigos");
        })
    }

    const handleChangeToNotifications = () => {
        startTransition(() => {
            setList(l => <NotificationList/>);
            setListName(ln => "Notificações");
        })
    }

    return(
        <>
            {!uid && !userLoggedIn && <Navigate to={'/'}></Navigate>}

            <main id={'dashboard'}>
                {!profileLoading && !friendsLoading && <>
                    {isMobile && <div className={'profile-button-container'}>
                        <ProfileButton/>
                    </div>}
                    <LettersProvider>
                        <ViewTransition>
                            <DashboardListing
                                list={list}
                                listName={listName}
                                addFriendModal={isAddModalOpen}
                                setAddFriendModal={setIsAddModalOpen}/>
                        </ViewTransition>
                        <Navbar
                            mail={handleChangeToUserMail}
                            sent={handleChangeToUserSentMail}
                            friends={handleChangeToUserFriends}
                            notif = {handleChangeToNotifications}/>
                    </LettersProvider>

                    {isAddModalOpen && <AddFriendModal
                        addFriendModal={isAddModalOpen}
                        setAddFriendModal={setIsAddModalOpen}/>}
                </>}
            </main>

        </>
    );
}