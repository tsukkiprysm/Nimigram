import {useNavigate} from "react-router-dom";
import BlankPfp from '../assets/blank_pfp.svg'
import {useAuth} from "../contexts/AuthContext.jsx";

function ProfileButton(props) {
    const {profileLoading, userProfile} = useAuth()

    const navigate = useNavigate()

    const handleClick = (e) => {
        navigate('/perfil');
    }

    return(
        <>
            {!profileLoading && <button onClick={(e) => handleClick(e)}>
                                    <img src={userProfile.photoURL ? userProfile.photoURL : BlankPfp} alt={'Profile Picture'} className={'profile-button-nav'} referrerPolicy="no-referrer"/>
                                </button>}
        </>
    );
}

export default ProfileButton;