import {Container, Nav, Navbar} from 'react-bootstrap';
import {NavLink, useNavigate} from 'react-router-dom';
import {useTranslation} from "react-i18next";


/**
 * La barre de navigation, permet de naviguer entre les différentes pages comme le profil, les salons, les messages privés et l'accueil.
 * Restera à ajouter la parties auth pour ne pas afficher la partie connexion et le reste si l'utilisateur n'est pas connecté.
 * @returns {JSX.Element}
 * @constructor
 */
function BarreDeNavigation({session, onLogout}) {

    const {t, i18n} = useTranslation();

    const navigate = useNavigate();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    }

    /**
     * Gere la navigation du logout
     */
    const handleClickLogout = () => {
        onLogout();
        navigate("/"); // redirige vers home
    };

    return (
        <Navbar className='BardeNavigation'>
            <Container>
                <Navbar.Brand>Harmony</Navbar.Brand>
                <Nav className='me-auto'>
                    <Nav.Link as={NavLink} to="/">{t('accueil')} </Nav.Link>
                    <Nav.Link as={NavLink} to='salons'>{t('salons ')} </Nav.Link>
                    <Nav.Link as={NavLink} to='messages-privés'>{t('DM')} </Nav.Link>
                    <Nav.Link as={NavLink} to='profil'>{t('profil')} </Nav.Link>

                    {session?.loggedIn ? (
                        <Nav.Link onClick={handleClickLogout}>{t('deconnexion')} </Nav.Link>
                    ) : (
                        <Nav.Link as={NavLink} to='connection'>{t('connexion')} </Nav.Link>
                    )}
                    { session?.isAdmin && (
                        <Nav.Link as={NavLink} to='admin'>{t('admin')}</Nav.Link>
                    )}

                    <button onClick={() => changeLanguage("fr")}>fr</button>
                    <button onClick={() => changeLanguage("en")}>en</button>
                </Nav>
            </Container>
        </Navbar>
    );
}

export default BarreDeNavigation;