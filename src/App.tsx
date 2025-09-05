import './App.css'
import FooterDePage from './components/Footers'
import {Container} from 'react-bootstrap'
import {Route, Routes, BrowserRouter} from 'react-router-dom'
import BarreDeNavigation from './components/BarreDeNavigation'
import Salons from './components/Salons'
import React, { useEffect } from 'react';
import DM from './components/DM'
import {useTranslation} from "react-i18next";


  
function App() {

    const { t } = useTranslation();

    useEffect(() => {
        document.title = "Harmony";
    }, []);


    return (
        <BrowserRouter>
            <div className="App">
                <BarreDeNavigation/>
                <Container>
                    <Routes>
                        <Route path="/" element={<h2>{t('pageAccueil')}</h2>}/>
                        <Route path="salons" element={<Salons/>}/>
                        <Route path="messages-privés" element={<DM/>}/>
                        <Route path="profil" element={<h2>Profil</h2>}/>
                        <Route path="connection" element={<h2>Connection</h2>}/>
                    </Routes>
                </Container>
                <FooterDePage/>
            </div>
        </BrowserRouter>
    )
}

export default App
