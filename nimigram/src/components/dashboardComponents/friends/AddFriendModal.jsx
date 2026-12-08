import Close from '../../../assets/close.svg'
import {useState, useEffect} from "react";
import {db} from "../../../firebase/firebase.js"
import {collection, doc, query, where, limit, getDocs} from "firebase/firestore";
import {useAuth} from "../../../contexts/AuthContext.jsx";
import UserItem from "./UserItem.jsx";
import BlankPfp from "../../../assets/blank_pfp.svg";

//normalizar o valor já que os usernames estão todos em lowercase
const normalizeUsername = (username) => {
    /* \s remove todas as instâncias de caracteres vazios; o + garante que, mesmo
    que os espaços em branco sejam contínuos, eles no fim vão ser reduzidos a apenas
    uma instância do replace; o g garante que ocorra globalmente e não apenas na primeira ocorrência*/
    return username.replace(/\s+/g, '').toLowerCase()
}

function AddFriendModal(props) {
    const {currentUser} = useAuth();

    const [username, setUsername] = useState('');
    const [debouncedUsername, setDebouncedUsername] = useState(username);
    const [results, setResults] = useState([]);

    //username que corresponde aos resultados guardados, para não mostrar resultados antigos antes do debounce acontecer
    const [searchedFor, setSearchedFor] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState('');

    const normalizedUsername = normalizeUsername(username);
    //analisa se os resultados atuais correspondem aos resultados que estão escritos no input ou se o debounce ainda não aconteceu
    const resultsAreCurrent = searchedFor === normalizedUsername;

    //Atualiza sempre que o input de pesquisa muda
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedUsername(normalizedUsername)
        }, 500);

        return () => {
            clearTimeout(handler);
        };

    }, [normalizedUsername]);

    useEffect(() => {
        if(!debouncedUsername) return;

        let ignore = false;

        const searchUsers = async () => {
            setIsSearching(true);
            setError('');

            try {
                const usersRef = collection(db, 'users');
                const usernameQuery = query(usersRef,
                    where('username', '>=', debouncedUsername),
                    where('username', '<=', debouncedUsername + '\uf8ff'),
                    limit(10));

                const snapshot = await getDocs(usernameQuery);

                //evita race conditions
                if(ignore) return;

                const users = snapshot.docs.map((docSnap) => {
                        const data = docSnap.data();
                        return {
                            id: docSnap.id,
                            username: data.username,
                            name: data.name,
                            photoURL: data.photoURL
                        };
                    });

                    setResults(users);
                    setSearchedFor(debouncedUsername);
            } catch (error) {
                if (ignore) return;
                console.log(error);
                setError('Não foi possível pesquisar. Tente novamente.');
            } finally {
                if (!ignore) {
                    setIsSearching(false);
                }
            }
        }

        searchUsers();

        return () => {
            ignore = true;
        };
    }, [debouncedUsername]);



    return(
        <div className={'add-friend-modal-overlay'}>
            <div id={'add-friend-modal'}>
                <div style={{width: '100%',textAlign: 'right'}}>
                    <button className={'close-button'} onClick={() => props.setAddFriendModal(!props.addFriendModal)}>
                        <img src={Close}/>
                    </button>
                </div>
                <input id={'search-user-input'}
                       type={'search'}
                       placeholder={'Pesquise pelo username'}
                       onChange={(e) => setUsername(e.target.value)}/>
                <hr></hr>
                <div className={'users-list'}>
                    {isSearching && <p>A procurar...</p>}

                    {/*{error && <p className={'form-error'}>{error}</p>}*/}

                    {!isSearching && !error && resultsAreCurrent && results.length === 0 && <p>Nenhum utilizador encontrado.</p>}

                    {resultsAreCurrent && results.filter((user) => user.id !== currentUser.uid).map((user) => (
                        <UserItem
                            key={user.id}
                            id={user.id}
                            name={user.name}
                            username={user.username}
                            photo={user.photoURL ? user.photoURL : BlankPfp}/>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default AddFriendModal;