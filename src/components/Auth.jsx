import {useContext, useEffect, useState} from 'react';
import * as Sentry from "@sentry/react";
import {useNavigate} from 'react-router-dom';
import {useTranslation} from "react-i18next";
import {getUsers, addUser, getHistorique} from "../data/historiqueManager";
import axios from "axios";
import {UserContext} from "./contexts/UserContext.js";
import {useTheme} from "./contexts/ThemeContext.jsx";

/**
 * Composant de gestion de l'authentification (connexion / création de compte).
 * Si le pseudo n'existe pas, un nouveau compte est créé.
 * Si le pseudo existe, le mot de passe est vérifié.
 * @param onLogin - Fonction callback appelée lors d'une connexion réussie.
 * @returns {JSX.Element}
 * @constructor
 */
export default function Auth({onLogin}) {
    const [pseudo, setPseudo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const {t} = useTranslation();
    const {setUser} = useContext(UserContext);
    const {i18n} = useTranslation();
    const {setTheme} = useTheme();
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!pseudo.trim() || !password.trim()) {
            setError(t("erreurConnexion"));
            return;
        }

        const users = getUsers();
        const existingUser = users.find(
            u => u.name.toLowerCase() === pseudo.trim().toLowerCase()
        );

        if (existingUser) {
            if (existingUser.password === password) {
                localStorage.setItem("current_user", JSON.stringify(existingUser));
                getHistorique();

                try {
                    console.log('Login data:', { pseudo, password });

                    const tokenRes = await axios.post('https://definitelynotharmony.dev/api/user/token', {
                        name: pseudo,
                        password: password
                    });

                    setUser(tokenRes.data);

                    const userData = tokenRes.data.user;

                    // Configurer Sentry avec les informations de l'utilisateur
                    Sentry.setUser({
                        id: userData.id,
                    });


                    i18n.changeLanguage(userData.language || 'fr');
                    setTheme(userData.light_mode ? 'light' : 'dark');


                } catch (error) {
                    console.error("Erreur lors de la récupération du token :", error);
                }
                onLogin(existingUser);
                navigate("/");
            } else {
                setError(t("erreurConnexion"));
            }
            return;
        }

        // Création d'un nouvel utilisateur puis récupération du token
        const id = Date.now().toString();
        const newUser = {id, name: pseudo.trim(), password};
        addUser(newUser);
        localStorage.setItem("current_user", JSON.stringify(newUser));
        getHistorique();

        try {
            await axios.post('https://definitelynotharmony.dev/api/user/', {
                name: pseudo,
                password: password
            });
            const tokenRes = await axios.post('https://definitelynotharmony.dev/api/user/token', {
                name: pseudo,
                password: password
            });
        } catch (error) {
            console.error("Erreur lors de l'envoi ou récupération du token :", error);
        }
        onLogin(newUser);
        navigate("/");
    };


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