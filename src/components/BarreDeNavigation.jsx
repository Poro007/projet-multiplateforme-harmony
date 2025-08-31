import {Container, Nav, Navbar} from 'react-bootstrap';
import {NavLink} from 'react-router-dom';


/**
 * La barre de navigation, permet de naviguer entre les différentes pages comme le profil, les salons, les messages privés et l'accueil.
 * Restera à ajouter la parties auth pour ne pas afficher la partie connexion et le reste si l'utilisateur n'est pas connecté.
 * @returns {JSX.Element}
 * @constructor
 */
function BarreDeNavigation() {
    return (
        <Navbar className='BardeNavigation'>
            <Container>
                <Navbar.Brand>Harmony</Navbar.Brand>
                <Nav className='me-auto'>
                    <Nav.Link as={NavLink} to="/">Accueil </Nav.Link>
                    <Nav.Link as={NavLink} to='salons'>Salons </Nav.Link>
                    <Nav.Link as={NavLink} to='messages-privés'>Messages privés </Nav.Link>
                    <Nav.Link as={NavLink} to='profil'>Profil </Nav.Link>
                    <Nav.Link as={NavLink} to='connection'>Connexion </Nav.Link>
                </Nav>
            </Container>
        </Navbar>
    );
}

export default (BarreDeNavigation);