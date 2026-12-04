import {useState, useEffect} from "react";
import {useNavigate, useParams} from "react-router-dom";
import React from "react";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import {addDoc, collection, onSnapshot, query, where} from "firebase/firestore";
import {db, auth} from "../firebase/firebase.js";
import {useAuth} from "../contexts/AuthContext.jsx";
import FriendItem from "../components/dashboardComponents/FriendItem.jsx";
import Pink from "../assets/pink-env.svg"
import Blue from "../assets/blue-env.svg"
import White from "../assets/white-env.svg"
import Red from "../assets/red-env.svg"


const useServerTime = () => {
    const [timeData, setTimeData] = useState(null);

    useEffect(() => {
        fetch('https://time.now/developer/api/ip')
            .then(res => res.json())
            .then(data => setTimeData(data))
            .catch(err => console.error(err));
    }, []);

    return timeData;
};



function Letter() {
    const {currentUser} = useAuth();

    const editor = useCreateBlockNote();

    const params = useParams();
    const mode = params.id === 'nova-carta' ? 'write' : 'view'

    const time = useServerTime();

    const navigate = useNavigate();

    const [timeData, setTimeData] = useState(null);
    const [addresse, setAddresse] = useState(null);
    const [content, setContent] = useState('');
    const [envelopeColor, setEnvelopeColor] = useState('white');
    const [sentFriendUids, setSentFriendUids] = useState(null);
    const [receivedFriendUids, setReceivedFriendUids] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const requestsRef = collection(db, 'friendRequests');

        // Duas igualdades em campos diferentes não precisam de índice composto
        const sentQuery = query(requestsRef,
            where('requester', '==', currentUser.uid),
            where('state', '==', 'approved'));

        const receivedQuery = query(requestsRef,
            where('requested', '==', currentUser.uid),
            where('state', '==', 'approved'));

        const handleError = (error) => {
            console.log(error);
            setError('Não foi possível carregar os amigos.');
        }

        const unsubscribeSent = onSnapshot(
            sentQuery,
            (snapshot) => {
                setSentFriendUids(snapshot.docs.map((docSnap) => docSnap.data().requested));
            },
            handleError
        );

        const unsubscribeReceived = onSnapshot(
            receivedQuery,
            (snapshot) => {
                setReceivedFriendUids(snapshot.docs.map((docSnap) => docSnap.data().requester));
            },
            handleError
        );

        // São dois ouvintes, por isso a limpeza cancela os dois
        return () => {
            unsubscribeSent();
            unsubscribeReceived();
        };
    }, [currentUser.uid]);

    const handleChange = () => {
        const html = editor.blocksToHTMLLossy(editor.document);
        setContent(html);
        console.log(content);
    }

    const sendLetter = async (e) => {
        e.preventDefault();

        if (isSending) return;

        if (content === '' || content === null) {
            setError("Não escreveste nada.");
            console.log(error )
            return;
        }

        try {
            setIsSending(true);
            setError('');
            await addDoc(collection(db, 'letters'), {
                sender: currentUser.uid,
                addresse: addresse,
                date: time,
                envelopeColor: envelopeColor,
                content: content
            })
        } catch (error) {
            setError('Não foi possível enviar a carta');
            console.log(error);
        } finally {
            setIsSending(false);
        }

        navigate('/');
    }

    const isLoading = sentFriendUids === null || receivedFriendUids === null;

    const friendUids = [...new Set([...(sentFriendUids ?? []), ...(receivedFriendUids ?? [])])];

    return(
        <main id={'letter-view-page'}>
            {!addresse && mode === 'write' && <>
                <div className={'letter-choose-addresse'}>
                    <div className={'friends-grid'}>
                        {friendUids.map((friendUid) => (
                            <button key={friendUid} onClick={() => {
                                setAddresse(friendUid);
                            }}>
                                <FriendItem friendUid={friendUid}/>
                            </button>
                        ))}
                    </div>
                </div>
            </>}

            {addresse && mode === 'write' && <>
                <div className={'letter-container'}>
                    <div className={'letter-content'}>
                        <BlockNoteView editor={editor} theme={'light'} onChange={handleChange} data-theming-css-demo/>
                    </div>
                </div>
                <div className={'letter-side-bar'}>
                    <div className={'envelope-color'}>
                        <button onClick={() => setEnvelopeColor('pink')}>
                            <img src={Pink} alt={'Pink envelope'}/>
                        </button>
                        <button onClick={() => setEnvelopeColor('blue')}>
                            <img src={Blue} alt={'Blue envelope'}/>
                        </button>
                        <button onClick={() => setEnvelopeColor('white')}>
                            <img src={White} alt={'White envelope'}/>
                        </button>
                        <button onClick={() => setEnvelopeColor('red')}>
                            <img src={Red} alt={'Red envelope'}/>
                        </button>
                    </div>
                    <button onClick={(e) => sendLetter(e)} className={'letter-send-button'}>
                        Enviar
                    </button>
                </div>
            </>}
        </main>
    );
}

export default Letter;