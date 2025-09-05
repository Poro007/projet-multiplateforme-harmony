import './App.css';
import FooterDePage from './components/Footers';
import {Container} from 'react-bootstrap';
import {Route, Routes, BrowserRouter} from 'react-router-dom';
import BarreDeNavigation from './components/BarreDeNavigation';
import Salons from './components/Salons';
import Auth from './components/Auth';
import Profil from './components/Profil';
import {useState} from "react";
import RouteConnecte from './components/RouteConnecte';

function App() {

    /**
     * Regarde l'état de la session si elle est locale.
     */
    const [session, setSession] = useState(() => {
        const saved = localStorage.getItem("session");
        return saved ? JSON.parse(saved) : null;
    });

    /**
     * Gere le login du User et set la session
     * @param pseudo
     */
    const handleLogin = (pseudo: string) => {
        const newSession = { user: pseudo, loggedIn: true };
        setSession(newSession);               // ← met à jour App.tsx
        localStorage.setItem('session', JSON.stringify(newSession));
    };

    /**
     * Gere le logout du User
     */
    const handleLogout = () => {
        setSession(null);
        localStorage.removeItem('session');
    };

    return (
        <BrowserRouter>
            <div className="App">
                <BarreDeNavigation session={session} onLogout={handleLogout} />
                <Container>
                    <Routes>
                        <Route path="/" element={<h2>Home Page</h2>} />
                        <Route
                            path="salons"
                            element={
                                <RouteConnecte session={session}>
                                    <Salons user={session?.user} />
                                </RouteConnecte>
                            }
                        />
                        <Route
                            path="messages-privés"
                            element={
                                <RouteConnecte session={session}>
                                    <h2>Messages-privé</h2>
                                </RouteConnecte>
                            }
                        />
                        <Route
                            path="profil"
                            element={
                                <RouteConnecte session={session}>
                                    <Profil user={session?.user}/>
                                </RouteConnecte>
                            }
                        />
                        <Route
                            path="connection"
                            element={<Auth onLogin={handleLogin} />}
                        />
                    </Routes>
                </Container>
                <h2>Page principale</h2>
                <FooterDePage />
            </div>
        </BrowserRouter>
    )
}

export default App
