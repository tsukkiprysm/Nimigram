import Add from "../../assets/add.svg";
import useIsMobile from "../useIsMobile.js";
import {Navigate, useNavigate} from "react-router-dom";

function DashboardListing(props) {

    const isMobile = useIsMobile();

    const navigate = useNavigate();

    return(
        <section id={'dashboard-listing'}>
            <div className={'dash-list-title'}>
                <h1>{props.listName}</h1>
                {props.listName === "Meus amigos" && <button onClick={() => props.setAddFriendModal(!props.addFriendModal)}>
                                                        Adicionar amigo
                                                     </button>}
            </div>
            <hr></hr>
            <select></select>
            <div className={'dash-list-content'}>{props.list}</div>
            {!isMobile && <button className={'new-letter-button'}
                                  onClick={() => {navigate('/carta/nova-carta')}}>
                              <img src={Add} alt={'New letter'}/>
                          </button>}
        </section>
    );
}

export default DashboardListing;