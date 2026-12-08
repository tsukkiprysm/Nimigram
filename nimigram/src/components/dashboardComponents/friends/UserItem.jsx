import {useEffect, useState} from "react";
import {db} from "../../../firebase/firebase.js"
import {collection, doc, getDocs, addDoc, setDoc, onSnapshot} from "firebase/firestore";
import {useAuth} from "../../../contexts/AuthContext.jsx";

function UserItem(props) {
    const {currentUser} = useAuth();

    //o botão precisa ler esse estado para saber se dá para adicionar, não dá ou se já é amigo
    const [sentState, setSentState] = useState(null);
    const [receivedState, setReceivedState] = useState(null);
    const [isRequesting, setIsRequesting] = useState(false);
    const [error, setError] = useState('');

    const uidCombo = `${currentUser.uid}${props.id}`
    const reverseUidCombo = `${props.id}${currentUser.uid}`

    const states = [sentState, receivedState];
    const requestState =
        states.includes('approved') ? 'approved' :
            states.includes('pending') ? 'pending' :
                null;

    //useEffect? para ler a db sempre e ver se mudou o estado na coleção
    useEffect(() => {
        return onSnapshot(
            doc(db, 'friendRequests', uidCombo),
            (snapshot) => {
                setSentState(snapshot.data()?.state ?? null);
            },
            (error) => {
                console.log(error);
                setError('Não foi possível verificar o estado do pedido');
            }
        )
    }, [uidCombo]);
    //não muda ent n faz diferença nas dependências mas é o
    // correto de fazer (procurar sobre isso na documentação)

    //pra verificar os que foram enviados ao user e não apenas os que o user enviou
    useEffect(() => {
        return onSnapshot(
            doc(db, 'friendRequests', reverseUidCombo),
            (snapshot) => {
                setReceivedState(snapshot.data()?.state ?? null);
            },
            (error) => {
                console.log(error);
                setError('Não foi possível verificar o estado do pedido');
            }
        )
    }, [reverseUidCombo]);

    //função de render para definir a aparência do botão
    const renderButton = () => {
        switch(requestState) {
            case 'pending':
                return <p>{sentState === 'pending' ? 'Solicitação enviada' : 'Enviou-te um pedido'}</p>
            case 'approved':
                return <p style={{padding: '0 1rem'}}>Amigos</p>
            case null:
            case 'rejected':
                return <button onClick={(e) => handleClick(e)} disabled={isRequesting}>Solicitar amizade</button>
            default:
                return null
        }
    }


    const handleClick = async (e) => {
        e.preventDefault();

        //verificar se o estado é null ou rejected para continuar, apesar de o botão só estar disponíveis nesses 2 mesmo
        if (requestState !== null && requestState !== 'rejected') return;

        //adicionar a request à coleção friendRequests
        // objeto com {requester: currentUser.uid, requested: props.userUid, state: pending | approved | rejected}
        try {
            //começa a solicitação
            setIsRequesting(true);
            setError('');
            await setDoc(doc(db, 'friendRequests', uidCombo), {
                requester: currentUser.uid,
                requested: props.id,
                state: 'pending'
            });
            console.log('Solicitação feita com sucesso!')
        } catch (error) {
            setError('Não foi possível fazer a solicitação.')
            console.log(error);
        } finally {
            setIsRequesting(false);
        }
    }

    return(
        <div className={'user-item'}>
            <img src={props.photo}/>
            <div className={'user-item-names'}>
                <p>{props.name}</p>
                <p>@{props.username}</p>
            </div>
            {renderButton()}
        </div>
    );
}

export default UserItem;