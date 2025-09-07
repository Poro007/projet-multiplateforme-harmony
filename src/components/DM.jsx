import {useState, useEffect, useRef} from "react";
import {getHistorique, addToHistorique, getUserInfo, getUsers} from "../data/historiqueManager.js";
import {useTranslation} from "react-i18next";

/**
 * Composant de messagerie instantanée (DM) entre utilisateurs.
 * Simule la présence en ligne des utilisateurs et gère les conversations privées.
 * @returns {JSX.Element}
 * @constructor
 */
export default function Messenger() {
    const {t} = useTranslation();
    const currentUser = getUserInfo();
    const currentUserId = currentUser?.id;

    const [users, setUsers] = useState(() => getUsers().map(u => ({...u, online: true})));
    const [dmConversations, setDmConversations] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState("");
    const [text, setText] = useState("");
    const [typingUser, setTypingUser] = useState(null);
    const messagesEndRef = useRef(null);

    // Simule la présence online/offline
    useEffect(() => {
        const interval = setInterval(() => {
            setUsers(prev =>
                prev.map(u =>
                    u.id !== currentUserId ? {...u, online: Math.random() > 0.3} : {...u, online: true}
                )
            );
        }, 5000);
        return () => clearInterval(interval);
    }, [currentUserId]);

    // Charge et regroupe les DMs de l'historique partagé
    useEffect(() => {
        const historique = getHistorique();

        // Prend seulement les messages DM (ayant userId1 ET userId2)
        const dmEntries = historique.filter(e => e.userId1 && e.userId2 && e.userId);

        // Regroupe les messages par paire d'utilisateurs (clé triée)
        const convMap = {};
        dmEntries.forEach(entry => {
            const key = [entry.userId1, entry.userId2].sort().join("-");
            if (!convMap[key]) {
                convMap[key] = {
                    id: key,
                    userId1: entry.userId1,
                    userId2: entry.userId2,
                    messages: [],
                };
            }
            if (!convMap[key].messages.find(m => m.id === entry.id)) {
                convMap[key].messages.push({
                    id: entry.id,
                    userId: entry.userId,
                    content: entry.content,
                    date: entry.date,
                });
            }
        });

        // Filtre pour ne garder que les conversations où l'utilisateur courant est impliqué
        const allDMs = Object.values(convMap).filter(
            dm => dm.userId1 === currentUserId || dm.userId2 === currentUserId
        );
        // Trie les messages par id (chronologique)
        allDMs.forEach(dm => dm.messages.sort((a, b) => a.id - b.id));
        setDmConversations(allDMs);

        // Sélectionne automatiquement la 1ère conversation si aucune sélectionnée ou si la sélection n'existe plus
        if (
            !selectedUserId ||
            !allDMs.some(dm => [dm.userId1, dm.userId2].includes(selectedUserId))
        ) {
            if (allDMs.length > 0) {
                const firstOther = allDMs[0].userId1 === currentUserId ? allDMs[0].userId2 : allDMs[0].userId1;
                setSelectedUserId(firstOther);
            } else {
                setSelectedUserId("");
            }
        }
        // eslint-disable-next-line
    }, [currentUserId]);

    // Scroll auto vers le bas
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [dmConversations, selectedUserId]);

    const getUserById = (id) => users.find(u => u.id === id);

    // Trouve la conversation entre currentUserId et l'autre utilisateur
    const getDM = (userId1, userId2) => {
        return dmConversations.find(
            dm =>
                (dm.userId1 === userId1 && dm.userId2 === userId2) ||
                (dm.userId1 === userId2 && dm.userId2 === userId1)
        );
    };

    const sendMessage = (msgText) => {
        if (!msgText.trim() || !selectedUserId) return;

        const newMessage = {
            id: Date.now(),
            userId: currentUserId,
            content: msgText,
            date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
            userId1: currentUserId,
            userId2: selectedUserId,
        };

        addToHistorique(newMessage);

        setDmConversations(prev => {
            const key = [currentUserId, selectedUserId].sort().join("-");
            const dmIndex = prev.findIndex(
                dm =>
                    (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                    (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
            );
            if (dmIndex !== -1) {
                const newDM = {...prev[dmIndex], messages: [...prev[dmIndex].messages, newMessage]};
                return [...prev.slice(0, dmIndex), newDM, ...prev.slice(dmIndex + 1)];
            } else {
                return [...prev, {id: key, userId1: currentUserId, userId2: selectedUserId, messages: [newMessage]}];
            }
        });

        setText("");
        setTypingUser(selectedUserId);

        setTimeout(() => {
            const autoReply = {
                id: Date.now() + 1,
                userId: selectedUserId,
                content: "Réponse automatique !",
                date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
                userId1: selectedUserId,
                userId2: currentUserId,
            };

            addToHistorique(autoReply);

            setDmConversations(prev => {
                const key = [currentUserId, selectedUserId].sort().join("-");
                const dmIndex = prev.findIndex(
                    dm =>
                        (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                        (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
                );
                if (dmIndex !== -1) {
                    const newDM = {...prev[dmIndex], messages: [...prev[dmIndex].messages, autoReply]};
                    return [...prev.slice(0, dmIndex), newDM, ...prev.slice(dmIndex + 1)];
                } else {
                    return [...prev, {id: key, userId1: selectedUserId, userId2: currentUserId, messages: [autoReply]}];
                }
            });

            setTypingUser(null);

            if (document.hidden && Notification.permission === "granted") {
                const nomUser = users.find((u) => u.id === selectedUserId)?.name || "Utilisateur";
                new Notification(nomUser + " (DM)", {
                    body: autoReply.content,
                    icon: "/public/harmony.png",
                });
            }
        }, 1500);
    };

    // Liste des DMs pour l'utilisateur courant
    const userDMs = dmConversations
        .map(dm => {
            const otherUserId = dm.userId1 === currentUserId ? dm.userId2 : dm.userId1;
            const otherUser = getUserById(otherUserId);
            const lastMessage = dm.messages.at(-1);
            return {...dm, otherUser, lastMessage};
        })
        .filter(dm => dm.otherUser); // filtre si l'user a été supprimé

    const currentDM = getDM(currentUserId, selectedUserId) || {messages: []};

    return (
        <div style={{display: "flex", height: "100vh"}}>
            <aside style={{width: "250px", borderRight: "1px solid #ccc", padding: "1rem"}}>
                <h2>{t("contacts")}</h2>
                {userDMs.map(dm => (
                    <div
                        key={dm.id}
                        style={{
                            padding: "0.5rem",
                            cursor: "pointer",
                            border: selectedUserId === dm.otherUser.id ? "1px solid #ccc" : "transparent",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem"
                        }}
                        onClick={() => setSelectedUserId(dm.otherUser.id)}
                    >
                        <span
                            style={{
                                width: "10px",
                                height: "10px",
                                borderRadius: "50%",
                                backgroundColor: dm.otherUser.online ? "green" : "gray",
                                display: "inline-block",
                            }}
                        />
                        <div>
                            <div>{dm.otherUser.name}</div>
                            <div style={{fontSize: "0.8rem", color: "gray"}}>
                                {dm.lastMessage ? dm.lastMessage.content : "Aucun message"}
                            </div>
                        </div>
                    </div>
                ))}
            </aside>

            <main style={{flex: 1, display: "flex", flexDirection: "column"}}>
                <header style={{padding: "1rem", borderBottom: "1px solid #ccc"}}>
                    {getUserById(selectedUserId)?.name} {getUserById(selectedUserId)?.online ? "🟢" : "⚪"}
                </header>

                <div style={{flex: 1, padding: "1rem", overflowY: "auto"}}>
                    {currentDM.messages.map(m => (
                        <div
                            key={m.id}
                            style={{
                                display: "flex",
                                justifyContent: m.userId === currentUserId ? "flex-end" : "flex-start",
                                marginBottom: "0.5rem",
                            }}
                        >
                            <div
                                style={{
                                    border: "1px solid #ccc",
                                    borderRadius: "10px",
                                    padding: "0.5rem 1rem",
                                    maxWidth: "60%",
                                }}
                            >
                                {m.content}
                                <div style={{fontSize: "0.7rem", color: "gray", textAlign: "right"}}>{m.date}</div>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef}/>
                </div>

                {typingUser === selectedUserId && (
                    <div style={{padding: "0.5rem 1rem", color: "gray"}}>
                        {getUserById(typingUser)?.name} {t('enTraitDeTaper')}
                    </div>
                )}

                <div style={{display: "flex", borderTop: "1px solid #ccc", padding: "0.5rem"}}>
                    <input
                        style={{flex: 1, padding: "0.5rem"}}
                        value={text}
                        onChange={e => setText(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && sendMessage(text)}
                        placeholder={t('écrireMessage')}
                    />
                    <button onClick={() => sendMessage(text)} style={{marginLeft: "0.5rem"}}>{t('send')}</button>
                </div>
            </main>
        </div>
    );
}