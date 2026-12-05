import arrowBack from "../assets/arrow_back.svg"
import {Link, Navigate, useParams} from "react-router-dom";
import {useAuth} from "../contexts/AuthContext.jsx";
import {logout} from "../firebase/auth.js";
import BlankPfp from "../assets/blank_pfp.svg"
import {useEffect, useState, useRef} from "react";
import {doc, onSnapshot, updateDoc} from "firebase/firestore";
import {updateProfile} from "firebase/auth";
import {auth, db} from "../firebase/firebase.js";
import {getAvatarUrl, uploadImage, validateImageFile} from "../services/cloudinary.jsx";

function ProfilePage() {
    const {userLoggedIn, userProfile, currentUser} = useAuth();

    const param = useParams();

    const [profile, setProfile] = useState(null);

    const [edit, setEdit] = useState(false);
    const [newBio, setNewBio] = useState('');
    const [photoFile, setPhotoFile] = useState(null);       // ficheiro escolhido (ainda não enviado)
    const [photoPreview, setPhotoPreview] = useState(null); // URL local só para pré-visualizar
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');

    const fileInputRef = useRef(null);

    useEffect(() => {
        setProfile(null);
        setEdit(false);
        if (param.useruid === currentUser.uid) return;
        return onSnapshot(
            doc(db, 'users', param.useruid),
            (snapshot) => {
                snapshot.exists() ? setProfile(snapshot.data()) : null;
            },
            (error) => {
                console.log(error);
            }
        );
    }, [param.useruid, currentUser.uid]);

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

    const startEdit = () => {
        setNewBio(userProfile && userProfile.bio ? userProfile.bio : '');
        setPhotoFile(null);
        setError('');
        setEdit(true);
    };

    const cancelEdit = () => {
        setEdit(false);
        setPhotoFile(null);
        setError('');
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];

        // Limpar o input deixa escolher o mesmo ficheiro outra vez
        e.target.value = '';

        if (!file) return;

        const problem = validateImageFile(file);
        if (problem) {
            setError(problem);
            return;
        }

        setError('');
        setPhotoFile(file);
    };

    const handleSave = async () => {
        if (isSaving) return;

        const bio = newBio.trim();
        if (bio.length > 180) {
            setError(`A bio não pode ter mais de 180 caracteres.`);
            return;
        }

        setIsSaving(true);
        setError('');

        try {
            // Só se escreve o que mudou
            const changes = {};

            if (bio !== (userProfile && userProfile.bio ? userProfile.bio : '')) {
                changes.bio = bio;
            }

            // 1. Envia a foto para o Cloudinary e recebe o URL
            if (photoFile) {
                try {
                    const uploadedUrl = await uploadImage(photoFile);
                    changes.photoURL = getAvatarUrl(uploadedUrl);
                } catch (uploadError) {
                    console.log(uploadError);
                    setError('Não foi possível enviar a foto.');
                    return;
                }
            }

            // 2. Guarda no Firestore (é daqui que a app lê o perfil)
            //O que isso significa?
            if (Object.keys(changes).length > 0) {
                await updateDoc(doc(db, 'users', currentUser.uid), changes);
            }

            // 3. Atualiza também a foto no Authentication. Usa-se o auth.currentUser (o utilizador real do Firebase),
            // e não o do contexto, que é uma cópia sem métodos. Se falhar, não estraga o resto: a app lê do Firestore.
            if (changes.photoURL) {
                try {
                    await updateProfile(auth.currentUser, {photoURL: changes.photoURL});
                } catch (authError) {
                    console.log(authError);
                }
            }

            // O onSnapshot do contexto traz o perfil atualizado, por isso não é preciso guardar nada à mão
            setPhotoFile(null);
            setEdit(false);
        } catch (error) {
            console.log(error);
            setError('Não foi possível guardar as alterações.');
        } finally {
            setIsSaving(false);
        }
    };

    return(
        <>
            {!userLoggedIn && <Navigate to={'/'}></Navigate>}

            {param.useruid === currentUser.uid && edit === false && <>
                <section id={'profile-page'}>
                    <div className={'back-arrow'}>
                        <Link to={'/dashboard'}>
                            <img src={arrowBack} alt={'Go back'}/>
                        </Link>
                    </div>
                    <div id={'profile-page-content'}>
                        <img src={userProfile && userProfile.photoURL ? userProfile.photoURL : BlankPfp} alt={'Profile Picture'}/>
                        <h1>{userProfile && userProfile.name}</h1>
                        <p>{userProfile && userProfile.username}</p>
                        <p>{userProfile && userProfile.bio}</p>
                        <hr></hr>
                        <button onClick={startEdit}>Editar perfil</button>
                        <button>Compartilhar perfil</button>
                        <button onClick={logout}>Sair</button>
                    </div>
                </section>
            </>}

            {profile && <>
                <section id={'profile-page'}>
                    <div className={'back-arrow'}>
                        <Link to={'/dashboard'}>
                            <img src={arrowBack} alt={'Go back'}/>
                        </Link>
                    </div>
                    <div id={'profile-page-content'}>
                        <img src={profile.photoURL ? profile.photoURL : BlankPfp} alt={'Profile Picture'}/>
                        <h1>{profile.name}</h1>
                        <p>{profile.username}</p>
                        <p>{profile.bio}</p>
                        <hr></hr>
                        <button>Compartilhar perfil</button>
                        <button>Remover amigo</button>
                    </div>
                </section>
            </>}

            {param.useruid === currentUser.uid && edit === true && <>
                <section id={'profile-page'}>
                    <div className={'back-arrow'}>
                        <Link to={'/dashboard'}>
                            <img src={arrowBack} alt={'Go back'}/>
                        </Link>
                    </div>
                    <div id={'profile-page-content'}>
                        {/* O input de ficheiro fica escondido: o botão da foto é que o abre */}
                        <input ref={fileInputRef}
                               type={'file'}
                               accept={'image/*'}
                               hidden={true}
                               onChange={handlePhotoChange}/>
                        <button type={'button'}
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
                        {error && <p className={'form-error'}>{error}</p>}
                        <hr></hr>
                        <button onClick={handleSave} disabled={isSaving}>
                            {isSaving ? 'A guardar...' : 'Salvar alterações'}
                        </button>
                        <button onClick={cancelEdit} disabled={isSaving}>Cancelar</button>
                    </div>
                </section>
            </>}

        </>
    );
}

export default ProfilePage