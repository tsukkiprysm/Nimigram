import {useLetter} from "../../contexts/LettersContext.jsx";

function UserMail(){
    const {receivedLetters} = useLetter();

    return(
        <div>
            <h1>User Mail</h1>
        </div>
    );
}

export default UserMail