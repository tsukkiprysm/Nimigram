import {useState, useEffect} from "react";
import {useNavigate, useParams} from "react-router-dom";
import React from "react";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import {addDoc, collection, onSnapshot, query, where, serverTimestamp, doc} from "firebase/firestore";
import {db, auth} from "../firebase/firebase.js";
import {useAuth} from "../contexts/AuthContext.jsx";
import FriendItem from "../components/dashboardComponents/friends/FriendItem.jsx";
import Pink from "../assets/pink-env.svg"
import Blue from "../assets/blue-env.svg"
import White from "../assets/white-env.svg"
import Red from "../assets/red-env.svg"


const getLocation = () => {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            resolve(null);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });
            },
            (error) => {
                console.log(error);
                resolve(null);
            },
            {timeout: 10000}
        );
    });
};

function LetterPage() {
    const {currentUser} = useAuth();

    const editor = useCreateBlockNote();

    const params = useParams();
    const mode = params.id === 'nova-carta' ? 'write' : 'view'

    const navigate = useNavigate();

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

    useEffect(() => {
        if(params.id !== 'nova-carta') {
            return onSnapshot(
                doc(db, 'letters', params.id),
                (snapshot) => snapshot.exists() ? setContent(snapshot.data().content) : setContent(''),
                (error) => console.log(error)
            );
        }
    }, []);

    useEffect(() => {
        if (params.id === 'nova-carta') return
        const blocks = editor.tryParseHTMLToBlocks(content);
        editor.replaceBlocks(editor.document, blocks);
    }, [editor, content]);

    const handleChange = () => {
        const html = editor.blocksToHTMLLossy(editor.document);
        setContent(html);
    }

    const sendLetter = async (e) => {
        e.preventDefault();

        if (isSending) return;

        if (content === '' || content === null) {
            setError("Não escreveste nada.");
            console.log(error)
            return;
        }

        setIsSending(true);
        setError('');

        try {
            const location = await getLocation();

            await addDoc(collection(db, 'letters'), {
                sender: currentUser.uid,
                addresse: addresse,
                date: serverTimestamp(),
                location: location,
                envelopeColor: envelopeColor,
                content: content
            });

            navigate('/');
        } catch (error) {
            setError('Não foi possível enviar a carta');
            console.log(error);
        } finally {
            setIsSending(false);
        }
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

            {mode === 'view' && <>
                <div className={'letter-container'}>
                    <div className={'letter-content'}>
                        <BlockNoteView editor={editor} theme={'light'} editable={false} data-theming-css-demo/>
                    </div>
                </div>
            </>}
        </main>
    );
}

export default LetterPage;