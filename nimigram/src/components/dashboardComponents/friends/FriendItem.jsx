import {useEffect, useState} from "react";
import {db} from "../../../firebase/firebase.js";
import {doc, onSnapshot} from "firebase/firestore";
import BlankPfp from "../../../assets/blank_pfp.svg";
import {useNavigate, Link} from "react-router-dom";

function FriendItem(props) {
    // Perfil do amigo (null se ainda não chegou ou se não existe)
    const [friend, setFriend] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        return onSnapshot(
            doc(db, 'users', props.friend),
            (snapshot) => {
                setFriend(snapshot.exists() ? snapshot.data() : null);
                setIsLoading(false);
            },
            (error) => {
                console.log(error);
                setFriend(null);
                setIsLoading(false);
            }
        );
    }, [props.friend]);

    if (isLoading) {
        return(
            <div className={'friend-item'}>
                <p>A carregar...</p>
            </div>
        );
    }

    const name = friend ? friend.name : 'Desconhecido';
    const photo = friend && friend.photoURL ? friend.photoURL : BlankPfp;

    return(
        <div className={'friend-item'}>
            {/* O no-referrer evita que as fotos do Google falhem a carregar */}
            <button onClick={props.onclick}>
                <img src={photo} alt={`Foto de ${name}`} referrerPolicy={'no-referrer'}/>
            </button>
            <p>{name}</p>
            {friend && <p>@{friend.username}</p>}
        </div>
    );
}

export default FriendItem;