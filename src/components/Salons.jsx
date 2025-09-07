import { useState, useEffect, useRef } from "react";
import mockData from "../data/mocker.js";
import { getHistorique, addToHistorique } from "../data/historiqueManager.js";
import {useTranslation} from "react-i18next";

export default function Salons() {
    const userId = "1"; // Remplace par l'utilisateur connecté dynamiquement si besoin
    const {t} = useTranslation();
    const [users, setUsers] = useState(mockData.users.map(u => ({ ...u, online: true })));
    const [salons, setSalons] = useState(mockData.salons);
    const [messagesBySalon, setMessagesBySalon] = useState(mockData.messagesSalons);

    // On calcule les salons de l'utilisateur connecté à chaque render
    const userSalons = salons.filter(salon => (salon.members || []).includes(userId));
    const [activeSalonId, setActiveSalonId] = useState(userSalons[0]?.id || "");
    const [typingUser, setTypingUser] = useState(null);
    const [text, setText] = useState("");
    const [addingSalon, setAddingSalon] = useState(false);
    const [newSalonName, setNewSalonName] = useState("");
    const [addingMember, setAddingMember] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState("");

    const messagesEndRef = useRef(null);

    // Historique: charger salons/messages au montage
    useEffect(() => {
        const historique = getHistorique(userId); // <-- Passe le userId ici !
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

        setSalons(prev => {
            let allSalons = [...prev];
            salonsFromHistory.forEach(salonHist => {
                let existing = allSalons.find(s => s.id === salonHist.id);
                if (!existing) {
                    allSalons.push({ ...salonHist });
                }
            });
            addMembersFromHistory.forEach(add => {
                let idx = allSalons.findIndex(s => s.id === add.salonId);
                if (idx !== -1 && !allSalons[idx].members.includes(add.userId)) {
                    allSalons[idx].members = [...allSalons[idx].members, add.userId];
                }
            });
            return allSalons;
        });
        setMessagesBySalon(prev => {
            let updated = { ...prev };
            Object.keys(messagesFromHistory).forEach(salonId => {
                updated[salonId] = [
                    ...(updated[salonId] || []),
                    ...messagesFromHistory[salonId].filter(
                        m => !(updated[salonId] || []).some(msg => msg.id === m.id)
                    ),
                ];
            });
            return updated;
        });
    }, [userId]); // <-- Si tu veux permettre le changement de user dynamiquement

    useEffect(() => {
        // Réinitialiser le salon actif si le salon actif actuel n'est plus dans la liste filtrée
        if (!userSalons.find(s => s.id === activeSalonId)) {
            setActiveSalonId(userSalons[0]?.id || "");
        }
        // eslint-disable-next-line
    }, [salons]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messagesBySalon, activeSalonId]);

    useEffect(() => {
        const interval = setInterval(() => {
            setUsers(prev =>
                prev.map(u =>
                    u.id !== userId ? { ...u, online: Math.random() > 0.3 } : u
                )
            );
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const getColorFromString = (str) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return `hsl(${hash % 360}, 60%, 70%)`;
    };

    const sendMessage = (msgText) => {
        if (!msgText.trim()) return;
        if (!activeSalonId) return;

        const newMsg = {
            id: Date.now(),
            userId,
            content: msgText,
            date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            salonId: activeSalonId,
        };

        addToHistorique(userId, newMsg); // <-- Passe le userId ici !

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
                    date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                    salonId: activeSalonId,
                };

                addToHistorique(userId, autoReply); // <-- Passe le userId ici !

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
        const newSalon = { id: newId, name: newSalonName.trim(), members: [userId] };
        addToHistorique(userId, { type: "salon", id: newId, name: newSalonName.trim(), members: [userId] }); // <-- Passe le userId ici !
        setSalons(prev => [...prev, newSalon]);
        setMessagesBySalon(prev => ({ ...prev, [newId]: [] }));
        setActiveSalonId(newId);
        setAddingSalon(false);
        setNewSalonName("");
    };

    // Ajout de membre (sauvegardé dans l'historique)
    const confirmAddMember = () => {
        if (!selectedUserId) return;
        addToHistorique(userId, { type: "add_member", salonId: activeSalonId, userId: selectedUserId }); // <-- Passe le userId ici !
        setSalons(prev =>
            prev.map(s =>
                s.id === activeSalonId
                    ? { ...s, members: [...(s.members || []), selectedUserId] }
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
    const currentUser = users.find(u => u.id === userId);

    return (
        <div style={{ display: "flex", height: "100vh" }}>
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
                    <div style={{ marginTop: "1rem" }}>
                        <input
                            type="text"
                            placeholder="Nom du salon..."
                            value={newSalonName}
                            onChange={e => setNewSalonName(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && confirmAddSalon()}
                            style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
                            autoFocus
                        />
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button onClick={confirmAddSalon} style={{ flex: 1, padding: "0.5rem" }}>
                                {t('creer')}
                            </button>
                            <button
                                onClick={() => {
                                    setAddingSalon(false);
                                    setNewSalonName("");
                                }}
                                style={{ flex: 1, padding: "0.5rem" }}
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

            <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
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
                                backgroundColor: currentUser?.online ? "green" : "gray",
                                display: "inline-block",
                                marginLeft: "0.5rem",
                            }}
                        />
                    </span>
                </header>

                {salonActif && (
                    <>
                        <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                            {(messagesBySalon[activeSalonId] || []).map(m => {
                                const user = users.find(u => u.id === m.userId) || { id: m.userId, name: m.userId };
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
                                                backgroundColor: getColorFromString(user.name),
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: "bold",
                                                marginRight: "0.75rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {user.name[0] ? user.name[0].toUpperCase() : "?"}
                                        </div>
                                        <div>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    gap: "0.5rem",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <strong>{user.name}</strong>
                                                <span style={{ fontSize: "0.75rem", color: "gray" }}>
                                                    {m.date}
                                                </span>
                                            </div>
                                            <div>{m.content}</div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {typingUser && (
                            <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
                                {users.find(u => u.id === typingUser)?.name || "Quelqu’un"} est en train d’écrire...
                            </div>
                        )}

                        <div
                            style={{
                                display: "flex",
                                borderTop: "1px solid #ccc",
                                padding: "0.5rem",
                            }}
                        >
                            <input
                                style={{ flex: 1, padding: "0.5rem" }}
                                value={text}
                                onChange={e => setText(e.target.value)}
                                placeholder="Écrire un message..."
                                onKeyDown={e => e.key === "Enter" && sendMessage(text)}
                            />
                            <button
                                onClick={() => sendMessage(text)}
                                style={{ marginLeft: "0.5rem" }}
                            >
                                {t('send')}
                            </button>
                            {addingMember ? (
                                <div style={{ marginLeft: "1rem", display: "flex", gap: "0.5rem" }}>
                                    <select
                                        value={selectedUserId}
                                        onChange={e => setSelectedUserId(e.target.value)}
                                        style={{ padding: "0.3rem" }}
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
                                    style={{ marginLeft: "0.5rem", padding: "0.3rem 0.6rem", cursor: "pointer" }}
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