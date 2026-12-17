import {useState, useEffect} from "react";
import {Navigate, useNavigate, useParams} from "react-router-dom";
import React from "react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import {addDoc, collection, onSnapshot, serverTimestamp, doc} from "firebase/firestore";
import {db} from "../firebase/firebase.js";
import {useAuth} from "../contexts/AuthContext.jsx";
import FriendItem from "../components/dashboardComponents/friends/FriendItem.jsx";
import {useFriendRequests} from "../contexts/FriendRequestsContext.jsx";
import Pink from "../assets/pink-env.svg"
import Blue from "../assets/blue-env.svg"
import White from "../assets/white-env.svg"
import Red from "../assets/red-env.svg"
import {getContentImageUrl, uploadImage, validateImageFile} from "../services/cloudinary.js";
import { BlockNoteSchema, defaultBlockSpecs } from "@blocknote/core";
import { filterSuggestionItems, insertOrUpdateBlockForSlashMenu } from "@blocknote/core/extensions";
import { useCreateBlockNote, SuggestionMenuController, getDefaultReactSlashMenuItems } from "@blocknote/react";
import { createYoutubeBlock } from "../custom_blocks/YoutubeBlock.jsx";
import { createSpotifyBlock } from "../custom_blocks/SpotifyBlock.jsx";
import arrowBack from "../assets/arrow_back.svg";
import ErrorPopup from "../components/ErrorPopup.jsx";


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

async function getLocationName(lat, lon) {

    const urlNames = new URL("https://nominatim.openstreetmap.org/reverse");
    urlNames.search = new URLSearchParams({
        lat,
        lon,
        format: "jsonv2", //resposta em json
        addressdetails: 1,
        zoom: 12,
    });

    //As diretrizes da API pedem uma identificação
    const resp = await fetch(urlNames, {
        headers: { "User-Agent": "Nimigram graziella.mc@ua.pt" },
    });

    //se o servidor devolver algum erro, é lançado um erro
    if (!resp.ok) throw new Error(`Erro ${resp.status}`);

    //Tansforma a resposta json num objeto
    const data = await resp.json();

    //guarda o valor da morada numa variavel
    const morada = data.address || {};

    return (
        morada.suburb ||
        morada.village ||
        morada.neighbourhood ||
        morada.city_district ||
        morada.city ||
        morada.municipality ||
        data.name ||
        data.display_name
    );
}

const uploadFile = async (file) => {
    const problem = validateImageFile(file);
    if (problem) throw new Error(problem);

    const url = await uploadImage(file);
    return getContentImageUrl(url);
}

const { audio, file, ...blocks } = defaultBlockSpecs;

const schema = BlockNoteSchema.create({
    blockSpecs: {
        ...blocks,
        youtube: createYoutubeBlock(),
        spotify: createSpotifyBlock(),
    },
});

function LetterPage() {
    const {currentUser, uid} = useAuth();
    const {friends, friendsLoading} = useFriendRequests();

    const editor = useCreateBlockNote({schema, uploadFile});

    const params = useParams();
    const mode = params.id === 'nova-carta' ? 'write' : 'view'

    const navigate = useNavigate();

    const [addresse, setAddresse] = useState(null);
    const [content, setContent] = useState('');
    const [envelopeColor, setEnvelopeColor] = useState('white');
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState(null);

    //Local, data e hora para mostrar na carta que está sendo visualizada
    const [time, setTime] = useState(null);
    const [location, setLocation] = useState(null);

    useEffect(() => {
        if(params.id !== 'nova-carta') {
            setAddresse(null);
            return onSnapshot(
                doc(db, 'letters', params.id),
                (snapshot) => {
                    if (snapshot.exists()) {
                        setContent(snapshot.data().content);
                        setTime(snapshot.data().date.toDate().toLocaleDateString());
                        const lat = snapshot.data().location.latitude;
                        const lon = snapshot.data().location.longitude
                        getLocationName(lat, lon).then(setLocation).catch(console.log);
                    } else {
                        setContent('');
                    }
                },
                (error) => console.log(error)
            );
        }
    }, [params.id]);

    useEffect(() => {
        if (params.id === 'nova-carta') return
        const blocks = editor.tryParseHTMLToBlocks(content);
        editor.replaceBlocks(editor.document, blocks);
    }, [params.id, editor, content]);

    const handleChange = () => {
        const html = editor.blocksToHTMLLossy(editor.document);
        setContent(html);
    }

    const sendLetter = async (e) => {
        e.preventDefault();

        if (isSending) return;

        if (content === '' || content === null) {
            setError({
                id: Date.now(),
                message: "Não escreveste nada."
            });
            console.log(error)
            return;
        }

        setIsSending(true);
        setError(null);

        try {
            const location = await getLocation();

            await addDoc(collection(db, 'letters'), {
                sender: currentUser.uid,
                addresse: addresse,
                date: serverTimestamp(),
                location: location,
                envelopeColor: envelopeColor,
                content: content,
                opened: false
            });

            navigate('/');
        } catch (error) {
            setError({
                id: Date.now(),
                message: 'Não foi possível enviar a carta'
            });
            console.log(error);
        } finally {
            setIsSending(false);
        }
    }



    return(
        <>
            {!uid && <Navigate to={'/'}></Navigate>}

            <main id={'letter-view-page'}>
                {error && <ErrorPopup key={error?.id} error={error} onClose={() => setError(null)} />}

                {!addresse && mode === 'write' && <>
                    <div className={'back-arrow'}>
                        <button style={{backgroundColor: 'transparent', padding: '0', border: 'none'}} onClick={() => navigate('/dashboard')}>
                            <img src={arrowBack} alt={'Go back'}/>
                        </button>
                    </div>
                    <div className={'letter-choose-addresse'}>
                        <h1>Escolha um amigo</h1>
                        <div className={'friends-grid'}>
                            {!friendsLoading && friends.map((friend) => {
                                const chooseAddresse = () => setAddresse(friend);
                                return (
                                    <FriendItem key={friend}
                                                friend={friend}
                                                onclick={chooseAddresse}/>
                                );
                            })}
                        </div>
                    </div>
                </>}

                {addresse && mode === 'write' && <>
                    <div className={'back-arrow'}>
                        <button style={{backgroundColor: 'transparent', padding: '0', border: 'none'}} onClick={() => setAddresse(null)}>
                            <img src={arrowBack} alt={'Go back'}/>
                        </button>
                    </div>
                    <div className={'letter-container'}>
                        <div className={'letter-content'}>
                            <BlockNoteView editor={editor} theme={'light'} onChange={handleChange} slashMenu={false} data-theming-css-demo>
                                <SuggestionMenuController
                                    triggerCharacter="/"
                                    getItems={async (query) =>
                                        filterSuggestionItems([
                                            ...getDefaultReactSlashMenuItems(editor),
                                            {
                                                title: "YouTube",
                                                group: "Media",
                                                aliases: ["video"],
                                                onItemClick: () => insertOrUpdateBlockForSlashMenu(editor, { type: "youtube" }),
                                            },
                                            {
                                                title: "Spotify",
                                                group: "Media",
                                                aliases: ["musica", "audio"],
                                                onItemClick: () => insertOrUpdateBlockForSlashMenu(editor, { type: "spotify" }),
                                            },
                                        ], query)
                                    }
                                />
                            </BlockNoteView>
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
                        <button
                            onClick={(e) => sendLetter(e)}
                            className={'letter-send-button'}
                            disabled={isSending}>
                            {isSending ? "Enviando..." : "Enviar"}
                        </button>
                    </div>
                </>}

                {mode === 'view' && <>
                    <div className={'back-arrow'}>
                        <button style={{backgroundColor: 'transparent', padding: '0', border: 'none'}} onClick={() => navigate('/dashboard')}>
                            <img src={arrowBack} alt={'Go back'}/>
                        </button>
                    </div>
                    <div className={'letter-container'}>
                        <div className={'letter-content'}>
                            <div className={'letter-info'}>
                                <p>{time}</p>
                                <p>{location && location}</p>
                            </div>
                            <BlockNoteView editor={editor} theme={'light'} editable={false} data-theming-css-demo/>
                        </div>
                    </div>
                </>}
            </main>
        </>
    );
}

export default LetterPage;