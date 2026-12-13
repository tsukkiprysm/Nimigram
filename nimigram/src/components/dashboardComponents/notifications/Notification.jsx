import {useEffect, useState} from "react";
import {db} from "../../../firebase/firebase.js";
import {doc, onSnapshot, updateDoc} from "firebase/firestore";

function Notification(props) {
    const [name, setName] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        return onSnapshot((doc(db, 'users', props.requesterUid)),
            (snapshot) => {
                snapshot.exists() ? setName(snapshot.data().name) : setName('Desconhecido')
            },
            (error) => {
                console.log(error);
                setName('Desconhecido')
            })
    }, [props.requesterUid]);

    const handleUpdate = async (newState) => {
        if (isUpdating) return;

        setIsUpdating(true);
        setError('');
        try {
            await updateDoc(doc(db, 'friendRequests', props.id), {
                state: newState
            });
        } catch (error) {
            console.log(error);
            setError('Não foi possível atualizar a solicitação.');
        } finally {
            setIsUpdating(false);
        }
    }

    return (
        <div className={'notification'}>

            <div>
                <h2>Solicitação de amizade</h2>
                <p>{name}</p>
            </div>
            <div className={'notification-button-container'}>
                <button className={'secondary-button'}
                        onClick={() => handleUpdate('rejected')}
                        disabled={isUpdating}>
                    Rejeitar
                </button>
                <button className={'highlight-button'}
                        onClick={() => handleUpdate('approved')}
                        disabled={isUpdating}>
                    Aceitar
                </button>
            </div>
        </div>
    );
}

export default Notification;