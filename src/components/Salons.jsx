import {useState, useEffect, useRef} from "react";
import {getHistorique, addToHistorique, getUserInfo, getUsers} from "../data/historiqueManager.js";
import {useTranslation} from "react-i18next";

/**
 * Composant principal de gestion des salons de discussion.
 * Permet de créer des salons, d'envoyer des messages, d'ajouter des membres.
 * Simule la présence en ligne/offline des utilisateurs.
 * @returns {JSX.Element}
 * @constructor
 */
export default function Salons() {
    const currentUser = getUserInfo();
    const userId = currentUser?.id;
    const {t} = useTranslation();

    // Utilisateurs (avec présence simulée)
    const [users, setUsers] = useState(() =>
        getUsers().map(u => ({...u, online: true}))
    );

    // Salons/messages depuis l'historique partagé
    const [salons, setSalons] = useState([]);
    const [messagesBySalon, setMessagesBySalon] = useState({});

    // UI states
    const [activeSalonId, setActiveSalonId] = useState("");
    const [typingUser, setTypingUser] = useState(null);
    const [text, setText] = useState("");
    const [addingSalon, setAddingSalon] = useState(false);
    const [newSalonName, setNewSalonName] = useState("");
    const [addingMember, setAddingMember] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState("");

    const messagesEndRef = useRef(null);

    // Charge salons/messages depuis l'historique commun
    useEffect(() => {
        const historique = getHistorique();
        let salonsFromHistory = [];
        let messagesFromHistory = {};
        let addMembersFromHistory = [];

        historique.forEach(entry => {
            if (entry.type === "salon") {
                if (!salonsFromHistory.find(s => s.id === entry.id)) {
                    salonsFromHistory.push({
                        id: entry.id,
                        name: entry.name,
                        members: entry.members,
                    });
                }
            } else if (entry.type === "add_member") {
                addMembersFromHistory.push(entry);
            } else if (entry.salonId) {
                messagesFromHistory[entry.salonId] = messagesFromHistory[entry.salonId] || [];
                if (!messagesFromHistory[entry.salonId].some(msg => msg.id === entry.id)) {
                    messagesFromHistory[entry.salonId].push(entry);
                }
            }
        });

        // Applique les ajouts de membres
        addMembersFromHistory.forEach(add => {
            let idx = salonsFromHistory.findIndex(s => s.id === add.salonId);
            if (idx !== -1 && !salonsFromHistory[idx].members.includes(add.userId)) {
                salonsFromHistory[idx].members = [...salonsFromHistory[idx].members, add.userId];
            }
        });

        setSalons(salonsFromHistory);
        setMessagesBySalon(messagesFromHistory);
    }, []);

    // Calcule les salons dont l'utilisateur courant est membre
    const userSalons = salons.filter(salon => (salon.members || []).includes(userId));

    // Salon actif par défaut
    useEffect(() => {
        if (!userSalons.find(s => s.id === activeSalonId)) {
            setActiveSalonId(userSalons[0]?.id || "");
        }
        // eslint-disable-next-line
    }, [salons, userId]);

    // Scroll auto
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [messagesBySalon, activeSalonId]);

    // Simule la présence online/offline
    useEffect(() => {
        const interval = setInterval(() => {
            setUsers(prev =>
                prev.map(u =>
                    u.id !== userId ? {...u, online: Math.random() > 0.3} : {...u, online: true}
                )
            );
        }, 5000);
        return () => clearInterval(interval);
    }, [userId]);

    // Couleur avatar
    const getColorFromString = (str) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return `hsl(${hash % 360}, 60%, 70%)`;
    };

    // Envoi d'un message
    const sendMessage = (msgText) => {
        if (!msgText.trim()) return;
        if (!activeSalonId) return;

        const newMsg = {
            id: Date.now(),
            userId,
            content: msgText,
            date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
            salonId: activeSalonId,
        };

        addToHistorique(newMsg);

        setMessagesBySalon(prev => ({
            ...prev,
            [activeSalonId]: [...(prev[activeSalonId] || []), newMsg],
        }));

        setText("");
        setTypingUser(null);

        // Simule une réponse automatique d'un autre membre du salon
        const salon = userSalons.find(s => s.id === activeSalonId);
        const otherMemberId = (salon?.members || []).find(id => id !== userId) || null;
        if (otherMemberId) {
            setTypingUser(otherMemberId);
            setTimeout(() => {
                const autoReply = {
                    id: Date.now() + 1,
                    userId: otherMemberId,
                    content: "Réponse automatique !",
                    date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
                    salonId: activeSalonId,
                };

                addToHistorique(autoReply);

                setMessagesBySalon(prev => ({
                    ...prev,
                    [activeSalonId]: [
                        ...(prev[activeSalonId] || []),
                        autoReply,
                    ],
                }));
                setTypingUser(null);
            }, 1500);
        }
    };

    // Création d'un salon (l'utilisateur connecté est automatiquement membre du salon)
    const confirmAddSalon = () => {
        if (!newSalonName.trim()) return;
        const newId = String(Date.now());
        const newSalon = {type: "salon", id: newId, name: newSalonName.trim(), members: [userId]};
        addToHistorique(newSalon);
        setSalons(prev => [...prev, {id: newId, name: newSalonName.trim(), members: [userId]}]);
        setMessagesBySalon(prev => ({...prev, [newId]: []}));
        setActiveSalonId(newId);
        setAddingSalon(false);
        setNewSalonName("");
    };

    // Ajout de membre (sauvegardé dans l'historique)
    const confirmAddMember = () => {
        if (!selectedUserId || !activeSalonId) return;
        addToHistorique({type: "add_member", salonId: activeSalonId, userId: selectedUserId});
        setSalons(prev =>
            prev.map(s =>
                s.id === activeSalonId && !s.members.includes(selectedUserId)
                    ? {...s, members: [...(s.members || []), selectedUserId]}
                    : s
            )
        );
        setAddingMember(false);
        setSelectedUserId("");
    };

    const salonActif = userSalons.find(s => s.id === activeSalonId);
    const availableUsers = users.filter(
        u => !(salonActif?.members || []).includes(u.id)
    );

    // Membres du salon actif avec leur statut online/offline
    const salonMembers = (salonActif?.members || [])
        .map(mid => users.find(u => u.id === mid))
        .filter(Boolean);

    return (
        <div style={{display: "flex", height: "100vh"}}>
            {/* Liste des salons */}
            <aside
                style={{
                    width: "250px",
                    borderRight: "1px solid #ccc",
                    padding: "1rem",
                }}
            >
                <h2>{t('messalons')}</h2>
                {userSalons.map(s => (
                    <div
                        key={s.id}
                        onClick={() => setActiveSalonId(s.id)}
                        style={{
                            padding: "0.5rem",
                            cursor: "pointer",
                            border: activeSalonId === s.id ? "1px solid #ccc" : "transparent",
                            borderRadius: "5px",
                            marginBottom: "0.25rem",
                        }}
                    >
                        # {s.name}
                    </div>
                ))}

                {addingSalon ? (
                    <div style={{marginTop: "1rem"}}>
                        <input
                            type="text"
                            placeholder="Nom du salon..."
                            value={newSalonName}
                            onChange={e => setNewSalonName(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && confirmAddSalon()}
                            style={{width: "100%", padding: "0.5rem", marginBottom: "0.5rem"}}
                            autoFocus
                        />
                        <div style={{display: "flex", gap: "0.5rem"}}>
                            <button onClick={confirmAddSalon} style={{flex: 1, padding: "0.5rem"}}>
                                {t('creer')}
                            </button>
                            <button
                                onClick={() => {
                                    setAddingSalon(false);
                                    setNewSalonName("");
                                }}
                                style={{flex: 1, padding: "0.5rem"}}
                            >
                                {t('annuler')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => setAddingSalon(true)}
                        style={{
                            marginTop: "1rem",
                            padding: "0.5rem",
                            width: "100%",
                            cursor: "pointer",
                        }}
                    >
                        {t('creerSalon')}
                    </button>
                )}
            </aside>

            {/* Chat principal */}
            <main style={{flex: 1, display: "flex", flexDirection: "column"}}>
                <header
                    style={{
                        padding: "1rem",
                        borderBottom: "1px solid #ccc",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <span># {salonActif?.name}</span>
                    <span>
                        <strong>{currentUser?.name}</strong>
                        <span
                            style={{
                                width: "10px",
                                height: "10px",
                                borderRadius: "50%",
                                backgroundColor: users.find(u => u.id === userId)?.online ? "green" : "gray",
                                display: "inline-block",
                                marginLeft: "0.5rem",
                            }}
                        />
                    </span>
                </header>

                {/* Liste des membres du salon actif */}
                {salonActif && (
                    <div style={{
                        padding: "0.5rem 1rem",
                        borderBottom: "1px solid #eee",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "1rem",
                    }}>
                        <strong>{t("membres")}</strong>
                        {salonMembers.map(m => (
                            <span
                                key={m.id}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.3rem",
                                    padding: "0.15rem 0.6rem",
                                    borderRadius: "12px",
                                    boxShadow: "0 1px 2px #0001",
                                }}
                            >
                                <span
                                    style={{
                                        width: "10px",
                                        height: "10px",
                                        borderRadius: "50%",
                                        backgroundColor: m.online ? "green" : "gray",
                                        display: "inline-block",
                                    }}
                                />
                                <span>{m.name}</span>
                            </span>
                        ))}
                    </div>
                )}

                {/* Messages */}
                {salonActif && (
                    <>
                        <div style={{flex: 1, padding: "1rem", overflowY: "auto"}}>
                            {(messagesBySalon[activeSalonId] || []).map(m => {
                                const sender = users.find(u => u.id === m.userId);
                                return (
                                    <div
                                        key={m.id}
                                        style={{
                                            display: "flex",
                                            alignItems: "flex-start",
                                            marginBottom: "1rem",
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "40px",
                                                height: "40px",
                                                borderRadius: "50%",
                                                backgroundColor: getColorFromString(sender?.name || ""),
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: "bold",
                                                marginRight: "0.75rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {sender?.name?.[0]?.toUpperCase() || "?"}
                                        </div>
                                        <div>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    gap: "0.5rem",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <strong>{sender?.name || "?"}</strong>
                                                <span style={{fontSize: "0.75rem", color: "gray"}}>
                                                    {m.date}
                                                </span>
                                            </div>
                                            <div>{m.content}</div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef}/>
                        </div>

                        {typingUser && (
                            <div style={{padding: "0.5rem 1rem", color: "gray"}}>
                                {users.find(u => u.id === typingUser)?.name || "Quelqu’un"} est en train d’écrire...
                            </div>
                        )}

                        {/* Input et actions */}
                        <div
                            style={{
                                display: "flex",
                                borderTop: "1px solid #ccc",
                                padding: "0.5rem",
                            }}
                        >
                            <input
                                style={{flex: 1, padding: "0.5rem"}}
                                value={text}
                                onChange={e => setText(e.target.value)}
                                placeholder="Écrire un message..."
                                onKeyDown={e => e.key === "Enter" && sendMessage(text)}
                            />
                            <button
                                onClick={() => sendMessage(text)}
                                style={{marginLeft: "0.5rem"}}
                            >
                                {t('send')}
                            </button>
                            {addingMember ? (
                                <div style={{marginLeft: "1rem", display: "flex", gap: "0.5rem"}}>
                                    <select
                                        value={selectedUserId}
                                        onChange={e => setSelectedUserId(e.target.value)}
                                        style={{padding: "0.3rem"}}
                                    >
                                        <option value="">-- Choisir un membre --</option>
                                        {availableUsers.map(u => (
                                            <option key={u.id} value={u.id}>
                                                {u.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button onClick={confirmAddMember}>{t('ajouter')}</button>
                                    <button onClick={() => setAddingMember(false)}>{t('annuler')}</button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setAddingMember(true)}
                                    style={{marginLeft: "0.5rem", padding: "0.3rem 0.6rem", cursor: "pointer"}}
                                >
                                    {t('rajoter')}
                                </button>
                            )}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}