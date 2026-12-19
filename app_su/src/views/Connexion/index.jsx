import { AuthContext } from "@/contexts/AuthContext";
import { useContext } from "react";
import config from "../../../cockpit.config";

const Connexion = () => {

    const { login } = useContext(AuthContext)

    const connect = (e) => {

        e.preventDefault();
        console.log(config.api_url)

        const { email, password } = e.target.elements;
        const credentials = {
            email: email.value,
            password: password.value
        }

        login(credentials)
            .then(() => {
                console.log('connecté');
            })
            .catch((err) => {
                console.log('erreur', err);
            })
    }

    return (
        <div>
            <h1>Connexion</h1>

            <form onSubmit={connect}>
                <label htmlFor="email">
                    <p>email</p>
                    <input name="email" type="text" placeholder="votre email" />
                </label>

                <label htmlFor="email">
                    <p>email</p>
                    <input name="password" type="text" placeholder="votre mot de passe" />
                </label>

                <button>Connexion</button>
            </form>


        </div>

        
    );
}

export default Connexion;