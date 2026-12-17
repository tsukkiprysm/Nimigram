import arrowBack from "../assets/arrow_back.svg"
import {Link, Navigate, useParams, useNavigate} from "react-router-dom";
import {useAuth} from "../contexts/AuthContext.jsx";
import {logout} from "../firebase/auth.js";
import BlankPfp from "../assets/blank_pfp.svg"
import React, {useEffect, useState, useRef} from "react";
import {doc, onSnapshot, setDoc, updateDoc, deleteDoc} from "firebase/firestore";
import {updateProfile} from "firebase/auth";
import {auth, db} from "../firebase/firebase.js";
import {getAvatarUrl, uploadImage, validateImageFile} from "../services/cloudinary.js";
import {useFriendRequests} from "../contexts/FriendRequestsContext.jsx";
import ErrorPopup from "../components/ErrorPopup.jsx";

function ProfilePage() {
    const {userProfile, uid} = useAuth();
    const {friends, pendingRequests} = useFriendRequests();

    const param = useParams();

    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);

    const [edit, setEdit] = useState(false);
    const [newBio, setNewBio] = useState('');

    // ficheiro escolhido (ainda não enviado)
    const [photoFile, setPhotoFile] = useState(null);

    // URL local só para pré-visualizar
    const [photoPreview, setPhotoPreview] = useState(null);

    const [isSaving, setIsSaving] = useState(false);
    const [isRequesting, setIsRequesting] = useState(false);
    const [isUrlCopied, setIsUrlCopied] = useState(false);
    const [sentState, setSentState] = useState(null);
    const [receivedState, setReceivedState] = useState(null);
    const [error, setError] = useState(null);

    const isFriend = friends.includes(param.useruid);
    const sentPending = sentState === 'pending';
    const receivedPending = receivedState === 'pending';

    const fileInputRef = useRef(null);

    useEffect(() => {
        setProfile(null);
        setEdit(false);
        if (!uid || param.useruid === uid) return;
        return onSnapshot(
            doc(db, 'users', param.useruid),
            (snapshot) => {
                snapshot.exists() ? setProfile(snapshot.data()) : null;
            },
            (error) => {
                console.log(error);
            }
        );
    }, [param.useruid, uid]);

    useEffect(() => {
        setSentState(null);
        setReceivedState(null);
        if (!uid || param.useruid === uid) return;

        const listen = (id, setState) => onSnapshot(
            doc(db, 'friendRequests', id),
            (snapshot) => setState(snapshot.data()?.state ?? null),
            (error) => console.log(error)
        );

        const unsubscribeSent = listen(`${uid}${param.useruid}`, setSentState);
        const unsubscribeReceived = listen(`${param.useruid}${uid}`, setReceivedState);

        return () => {
            unsubscribeSent();
            unsubscribeReceived();
        };
    }, [param.useruid, uid]);

    //preview da foto
    useEffect(() => {
        if (!photoFile) {
            setPhotoPreview(null);
            return;
        }

        const previewUrl = URL.createObjectURL(photoFile);
        setPhotoPreview(previewUrl);

        return () => {
            URL.revokeObjectURL(previewUrl);
        };
    }, [photoFile]);



    const copyProfileUrl = async () => {
        setIsUrlCopied(false);
        try {
            await navigator.clipboard.writeText(window.location.href);
            setIsUrlCopied(true);
        } catch (error) {
            console.log(error);
        } finally {
            setTimeout(() => {
                setIsUrlCopied(false);
            }, 5000)
        }
    }

    const handleLogout = async () => {
        await logout();
        navigate('/', {replace: true});
    };

    const startEdit = () => {
        setNewBio(userProfile && userProfile.bio ? userProfile.bio : '');
        setPhotoFile(null);
        setError(null);
        setEdit(true);
    };

    const cancelEdit = () => {
        setEdit(false);
        setPhotoFile(null);
        setError(null);
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];

        // Limpar o input deixa escolher o mesmo ficheiro outra vez
        e.target.value = '';

        if (!file) return;

        const problem = validateImageFile(file);
        if (problem) {
            setError({
                id: Date.now(),
                message: problem
            });
            return;
        }

        setError(null);
        setPhotoFile(file);
    };

    const handleSave = async () => {
        if (isSaving) return;

        const bio = newBio.trim();
        if (bio.length > 180) {
            setError({
                id: Date.now(),
                message: 'A bio não pode ter mais de 180 caracteres.'
            });
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            // Só se escreve o que mudou
            const changes = {};

            if (bio !== (userProfile && userProfile.bio ? userProfile.bio : '')) {
                changes.bio = bio;
            }

            // Envia a foto para o Cloudinary e recebe o URL
            if (photoFile) {
                try {
                    const uploadedUrl = await uploadImage(photoFile);
                    changes.photoURL = getAvatarUrl(uploadedUrl);
                } catch (uploadError) {
                    console.log(uploadError);
                    setError({
                        id: Date.now(),
                        message: 'Não foi possível enviar a foto.'
                    });
                    return;
                }
            }

            // Só guarda no Firestore se houver alguma mudança
            // Object.keys() é um metodo do js que devolver um array com as chaves de um objeto, tipo o metodo keys() do python
            if (Object.keys(changes).length > 0) {
                await updateDoc(doc(db, 'users', uid), changes);
            }

            // Atualiza também a foto no Authentication
            if (changes.photoURL) {
                try {
                    await updateProfile(auth.currentUser, {photoURL: changes.photoURL});
                } catch (authError) {
                    console.log(authError);
                }
            }

            setPhotoFile(null);
            setEdit(false);
        } catch (error) {
            console.log(error);
            setError({
                id: Date.now(),
                message: 'Não foi possível guardar as alterações.'
            });
        } finally {
            setIsSaving(false);
        }
    };

    const uidCombo = `${uid}${param.useruid}`
    const reverseUidCombo = `${param.useruid}${uid}`

    const handleRequest = async (e) => {
        e.preventDefault();

        //não é possível mas better safe then sorry
        if (param.useruid === uid) return;

        //adicionar a request à coleção friendRequests
        // objeto com {requester: currentUser.uid, requested: props.userUid, state: pending | approved | rejected}
        try {
            //começa a solicitação
            setIsRequesting(true);
            setError(null);
            await setDoc(doc(db, 'friendRequests', uidCombo), {
                requester: uid,
                requested: param.useruid,
                state: 'pending'
            });
            console.log('Solicitação feita com sucesso!')
        } catch (error) {
            setError({
                id: Date.now(),
                message: 'Não foi possível fazer a solicitação.'
            })
            console.log(error);
        } finally {
            setIsRequesting(false);
        }
    }

    const handleRemove = async (e) => {
        e.preventDefault();

        if (param.useruid === uid) return;

        try {
            //começa a solicitação
            setIsRequesting(true);
            setError(null);
            await deleteDoc(doc(db, 'friendRequests', uidCombo));
            await deleteDoc(doc(db, 'friendRequests', reverseUidCombo));
            console.log('Amigo removido')
        } catch (error) {
            setError({
                id: Date.now(),
                message: 'Não foi possível remover o amigo'
            })
            console.log(error);
        } finally {
            setIsRequesting(false);
        }
    }

    return(
        <>
            {!uid && <Navigate to={'/'}></Navigate>}

            {param.useruid === uid ? (
                <section id={'profile-page'}>

                    {error && <ErrorPopup key={error?.id} error={error} onClose={() => setError(null)} />}

                    <div className={'back-arrow'}>
                        {edit ? (
                            <button style={{backgroundColor: 'transparent', padding: '0', border: 'none'}} onClick={() => setEdit(false)}>
                                <img src={arrowBack} alt={'Go back'}/>
                            </button>
                        ) : (
                            <Link to={'/dashboard'}>
                                <img src={arrowBack} alt={'Go back'}/>
                            </Link>
                        )}
                    </div>
                    <div id={'profile-page-content'}>
                        {edit ? (
                            <>
                                {/* O input de ficheiro fica escondido: o botão da foto é que o abre */}
                                <input ref={fileInputRef}
                                       type={'file'}
                                       accept={'image/*'}
                                       hidden={true}
                                       onChange={handlePhotoChange}/>
                                <button className={'change-photo-button'} type={'button'}
                                        onClick={() => fileInputRef.current.click()}
                                        disabled={isSaving}>
                                    <img src={photoPreview || (userProfile && userProfile.photoURL) || BlankPfp}
                                         alt={'Foto de perfil (clica para alterar)'}
                                         referrerPolicy={'no-referrer'}/>
                                </button>
                                <h1>{userProfile && userProfile.name}</h1>
                                <p>{`@${userProfile ? userProfile.username : ''}`}</p>
                                <textarea value={newBio}
                                          maxLength={180}
                                          placeholder={'Escreve a tua bio'}
                                          onChange={(e) => setNewBio(e.target.value)}/>
                                <p>{newBio.length}/{180}</p>
                                <hr></hr>
                                <button onClick={handleSave} disabled={isSaving}>
                                    {isSaving ? 'A guardar...' : 'Salvar alterações'}
                                </button>
                                <button onClick={cancelEdit} disabled={isSaving}>Cancelar</button>
                            </>
                        ) : (
                            <>
                                <img src={userProfile && userProfile.photoURL ? userProfile.photoURL : BlankPfp} alt={'Profile Picture'}/>
                                <h1>{userProfile && userProfile.name}</h1>
                                <p>{`@${userProfile ? userProfile.username : ''}`}</p>
                                <p>{userProfile && userProfile.bio}</p>
                                <hr></hr>
                                <button onClick={startEdit}>Editar perfil</button>
                                <button onClick={copyProfileUrl}>{isUrlCopied ? 'Perfil copiado com sucesso!' : 'Compartilhar perfil'}</button>
                                <button onClick={handleLogout}>Sair</button>
                            </>
                        )}
                    </div>
                </section>
            ) : profile && (
                <section id={'profile-page'}>
                    <div className={'back-arrow'}>
                        <Link to={'/dashboard'}>
                            <img src={arrowBack} alt={'Go back'}/>
                        </Link>
                    </div>
                    <div id={'profile-page-content'}>
                        <img src={profile.photoURL ? profile.photoURL : BlankPfp} alt={'Profile Picture'}/>
                        <h1>{profile.name}</h1>
                        <p>{`@${userProfile ? userProfile.username : ''}`}</p>
                        <p>{profile.bio}</p>
                        <hr></hr>
                        <button onClick={copyProfileUrl}>{isUrlCopied ? 'Perfil copiado com sucesso!' : 'Compartilhar perfil'}</button>
                        {isFriend ? (
                            <button onClick={handleRemove} disabled={isRequesting}>Remover amigo</button>
                        ) : (
                            <button onClick={handleRequest} disabled={isRequesting || sentPending || receivedPending}>
                                {sentPending ? 'Solicitação enviada' : receivedPending ? 'Já te enviou um pedido' : 'Adicionar amigo'}
                            </button>
                        )}
                    </div>
                </section>
            )}

        </>
    );
}

export default ProfilePage