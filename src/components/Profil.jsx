import {useTranslation} from "react-i18next";

/**
 * Composant de profil utilisateur, affiche le pseudo de l'utilisateur actif.
 * @param user {Object} L'utilisateur actif ({id, name, ...})
 * @returns {JSX.Element}
 */
export default function Profil({user}) {
    const {t} = useTranslation();

    if (!user) {
        return <div>{t('aucunUtilisateur')}</div>;
    }

    return (
        <div>
            <h2>{t('pseudoUser')}</h2>
            <h1>{user.name}</h1>
        </div>
    );
}