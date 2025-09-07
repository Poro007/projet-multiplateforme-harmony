import {useTranslation} from "react-i18next";

export default function Profil({user}) {
    /**
     * Les informations (le pseudo) du User actif
     */

    const {t} = useTranslation();
    return (
        <div>
            <h2>{t('pseudoUser')}</h2>
            <h1>{user}</h1>
        </div>
    )
}