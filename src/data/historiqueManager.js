// Pour chaque utilisateur, l'historique est stocké sous la clé "harmony_USERID"
const HARMONY_KEY_PREFIX = "harmony_";

// Nécessite un userId (string) à chaque appel
export const getHistorique = (userId) => {
    const key = HARMONY_KEY_PREFIX + userId;
    const historique = localStorage.getItem(key);
    return historique ? JSON.parse(historique) : [];
};

export const addToHistorique = (userId, entry) => {
    const historique = getHistorique(userId);
    historique.push(entry);
    localStorage.setItem(HARMONY_KEY_PREFIX + userId, JSON.stringify(historique));
};

// clear l'historique de l'utilisateur courant
export const clearHistorique = (userId) => {
    localStorage.removeItem(HARMONY_KEY_PREFIX + userId);
};

// Pour usage avancé : injecte l'historique de l'utilisateur dans mockData (si besoin)
export const updateMockDataAvecHistorique = (mockData, userId) => {
    const historique = getHistorique(userId);
    mockData.historique = historique;
};

export const getUserInfo = (userId) => {
    const users = JSON.parse(localStorage.getItem("current_user") || "[]");
    return users.find(u => u.id === userId) || null;
}