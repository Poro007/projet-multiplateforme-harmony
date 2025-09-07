import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from "react-i18next";
import {getUsers, addUser, getHistorique} from "../data/historiqueManager"; // adapte le chemin

/**
 * Composant de gestion de l'authentification (connexion / création de compte).
 * Si le pseudo n'existe pas, un nouveau compte est créé.
 * Si le pseudo existe, le mot de passe est vérifié.
 * @param onLogin
 * @returns {JSX.Element}
 * @constructor
 */
export default function Auth({onLogin}) {
    const [pseudo, setPseudo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const {t} = useTranslation();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!pseudo.trim() || !password.trim()) {
            setError(t("erreurConnexion"));
            return;
        }

        // Récupère tous les utilisateurs via la méthode dédiée
        const users = getUsers();

        // Cherche si le pseudo existe déjà (case insensitive conseillé)
        const existingUser = users.find(
            u => u.name.toLowerCase() === pseudo.trim().toLowerCase()
        );

        if (existingUser) {
            if (existingUser.password === password) {
                // Mot de passe OK : connexion
                localStorage.setItem("current_user", JSON.stringify(existingUser));
                getHistorique(); // Init historique si besoin
                onLogin(existingUser);
                navigate("/");
            } else {
                setError(t("erreurConnexion"));
            }
            return;
        }

        // Création d'un nouvel utilisateur
        const id = Date.now().toString();
        const newUser = {id, name: pseudo.trim(), password};
        addUser(newUser);
        localStorage.setItem("current_user", JSON.stringify(newUser));
        getHistorique(); // Init historique si besoin
        onLogin(newUser);
        navigate("/");
    }

    return (
        <div>
            <h2>{t('connexion')}</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={pseudo}
                    onChange={e => setPseudo(e.target.value)}
                    placeholder={t('pseudoUser')}
                    autoComplete="username"
                />
                <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={t('passWord') || "Mot de passe"}
                    autoComplete="current-password"
                />
                <button type="submit">{t('seConnecter')}</button>
            </form>
            {error && <p style={{color: "red"}}>{error}</p>}
        </div>
    )
}