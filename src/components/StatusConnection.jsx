import {useEffect, useState} from "react";

/**
 * Composent qui servira à afficher le statut de la connexion internet. offline ou online.
 * @returns {JSX.Element}
 * @constructor
 */
function StatusConnection() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    // Précharger les images pour éviter un flash lors du changement d'état (car on peut pas charger une image while offline...)
    useEffect(() => {
        const onlineImage = new Image();
        const offlineImage = new Image();
        onlineImage.src = "/wifi.png";
        offlineImage.src = "/noWifi.png";
    }, []);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);
    // Afficher une icône différente selon le statut de la connexion
    return (
        <div className={`p-2 text-center ${isOnline ? "bg-green-500" : "bg-red-500"}`}>
            <img
                src={isOnline ? "/wifi.png" : "/noWifi.png"}
                alt={isOnline ? "Online" : "Offline"}
                style={{width: "32px", height: "32px"}}
            />
        </div>
    );
}

export default StatusConnection;