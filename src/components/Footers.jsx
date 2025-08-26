import {useEffect, useState} from "react";

function ConnectionStatus() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <div className={`p-2 text-center ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}>
            {isOnline ?
                <img src="/wifi.png" alt="Online" style={{ width: '32px', height: '32px' }} /> :
                <img src="/noWifi.png" alt="Offline" style={{ width: '32px', height: '32px' }} />
            }
        </div>
    );
}


function FooterDePage() {
    return (
        <footer className="bg-gray-800 text-white py-4 mt-8">
            <div className="container mx-auto text-center">
                <p>&copy; 2025 Harmony. Tous droits réservés. <ConnectionStatus/></p>
            </div>
        </footer>
    );
}


export default FooterDePage;