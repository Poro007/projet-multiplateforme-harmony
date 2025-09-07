import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {useTranslation} from "react-i18next";

export default function Auth({ onLogin }) {
    const [pseudo, setPseudo] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const {t} = useTranslation();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!pseudo.trim()) {
            setError("Veuillez entrer un pseudo");
            return;
        }

        // Récupère tous les utilisateurs (objets {id, name})
        const users = JSON.parse(localStorage.getItem("users") || "[]");

        // Vérifie si le pseudo existe déjà
        if (users.some(u => u.name === pseudo.trim())) {
            setError("Ce pseudo existe déjà");
            return;
        }

        // Génère un id unique
        const id = Date.now().toString();

        // Crée le nouvel utilisateur
        const newUser = { id, name: pseudo.trim() };
        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("current_user", JSON.stringify(newUser));

        onLogin(newUser); // Passe l'objet utilisateur complet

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
                    placeholder="Pseudo"
                />
                <button type="submit">{t('seConnecter')}</button>
            </form>
            {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
    )
}