import {useEffect, useState} from "react";

/**
 * Composant affichant le statut de la connexion internet.
 * @returns {JSX.Element}
 * @constructor
 */
function StatusConnection() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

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

    return (
        <div className={`p-2 text-center ${isOnline ? "bg-green-500" : "bg-red-500"}`}>
            {/* Les deux images sont toujours présentes, une seule visible */}
            <img
                src="/wifi.png"
                alt="Online"
                style={{
                    width: "32px",
                    height: "32px",
                    display: isOnline ? "inline-block" : "none"
                }}
            />
            <img
                src="/noWifi.png"
                alt="Offline"
                style={{
                    width: "32px",
                    height: "32px",
                    display: isOnline ? "none" : "inline-block"
                }}
            />
        </div>
    );
}

export default StatusConnection;