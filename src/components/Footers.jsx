import StatusConnection from "./StatusConnection.jsx";

function FooterDePage() {
    return (
        <footer className="bg-gray-800 text-white py-4 mt-8">
            <div className="container mx-auto flex items-center justify-between">
                <p>&copy; 2025 Harmony. Tous droits réservés.</p>
                <StatusConnection/>
            </div>
        </footer>
    );
}


export default FooterDePage;