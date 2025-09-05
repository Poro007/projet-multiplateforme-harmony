import { Navigate } from "react-router-dom";

export default function RouteConnecte({ session, children }) {
    /**
     * Regarde si il y a une session en cours, sinon on redirige vers la connexion
     */
    if (!session || !session.loggedIn) {
        // Si pas connecté, redirige vers connexion
        return <Navigate to="/connection" replace />;
    }

    // Sinon, affiche l'enfant
    return children;
}