import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Auth({ onLogin }) {
    const [pseudo, setPseudo] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        /**
         * Vérifie si le pseudo est null (0 lettre)
         */
        if (!pseudo.trim()) {
            setError("Veuillez entrer un pseudo");
            return;
        }

        /**
         * Vérifie si le pseudo existe déja
         */
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        if (users.includes(pseudo)) {
            setError("Ce pseudo existe déjà");
            return;
        }

        /**
         * Set le user dans le storage
         */
        users.push(pseudo);
        localStorage.setItem("users", JSON.stringify(users));
        onLogin(pseudo); // Notifie App que l'utilisateur est connecté

        /**
         * Retourne a la fenetre principale
         */
        navigate("/");
    }

    return (
        <div>
            <h2>Connexion</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={pseudo}
                    onChange={e => setPseudo(e.target.value)}
                    placeholder="Pseudo"
                />
                <button type="submit">Se connecter</button>
            </form>
            {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
    )
}