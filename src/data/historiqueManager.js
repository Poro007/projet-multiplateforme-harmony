const HARMONY_KEY = 'harmony';

export const getHistorique = () => {
    const historique = localStorage.getItem(HARMONY_KEY);
    return historique ? JSON.parse(historique) : [];

};

export const addToHistorique = (entry) => {
    const historique = getHistorique();
    historique.push(entry);
    localStorage.setItem(HARMONY_KEY, JSON.stringify(historique));
}

//clear l'historique, ne devrait pas vraiment pas être utilisé
export const clearHistorique = () => {
    localStorage.removeItem(HARMONY_KEY);
};

export const updateMockDataAvecHistorique = (mockData) => {
    const historique = getHistorique();
    mockData.historique = historique;
}