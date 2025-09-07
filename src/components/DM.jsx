import { useState, useEffect, useRef } from "react";
import mockData from "../data/mocker.js";
import { getHistorique, addToHistorique } from "../data/historiqueManager.js";
import {useTranslation} from "react-i18next";

export default function Messenger() {
    const currentUserId = "1"; // Tom
    const [dmConversations, setDmConversations] = useState(mockData.dm);
    const [selectedUserId, setSelectedUserId] = useState("2");
    const [text, setText] = useState("");
    const [typingUser, setTypingUser] = useState(null);

    const {t} = useTranslation();

    const messagesEndRef = useRef(null);

    const [users, setUsers] = useState(
        mockData.users.map(u => ({ ...u, online: true }))
    );

    useEffect(() => {
        // Load history and merge with existing conversations
        const historique = getHistorique();
        setDmConversations(prev => {
            const updatedDMs = [...prev];
            historique.forEach(entry => {
                const dmIndex = updatedDMs.findIndex(
                    dm =>
                        (dm.userId1 === entry.userId1 && dm.userId2 === entry.userId2) ||
                        (dm.userId1 === entry.userId2 && dm.userId2 === entry.userId1)
                );

                if (dmIndex !== -1) {
                    // Check if the message already exists
                    const messageExists = updatedDMs[dmIndex].messages.some(
                        msg => msg.id === entry.id
                    );
                    if (!messageExists) {
                        updatedDMs[dmIndex].messages.push(entry);
                    }
                } else {
                    updatedDMs.push({
                        id: updatedDMs.length + 1,
                        userId1: entry.userId1,
                        userId2: entry.userId2,
                        messages: [entry],
                    });
                }
            });
            return updatedDMs;
        });
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [dmConversations, selectedUserId]);

    useEffect(() => {
        const interval = setInterval(() => {
            setUsers(prev =>
                prev.map(u =>
                    u.id !== currentUserId ? { ...u, online: Math.random() > 0.3 } : u
                )
            );
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const getUserById = (id) => users.find(u => u.id === id);

    const getDM = (userId1, userId2) => {
        return dmConversations.find(
            dm =>
                (dm.userId1 === userId1 && dm.userId2 === userId2) ||
                (dm.userId1 === userId2 && dm.userId2 === userId1)
        );
    };

    const sendMessage = (msgText) => {
        if (!msgText.trim()) return;

        const newMessage = {
            id: Date.now(),
            userId: currentUserId,
            content: msgText,
            date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        // Save the message to history
        addToHistorique({
            userId1: currentUserId,
            userId2: selectedUserId,
            ...newMessage,
        });

        setDmConversations(prev => {
            const dmIndex = prev.findIndex(
                dm =>
                    (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                    (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
            );

            if (dmIndex !== -1) {
                const newDM = { ...prev[dmIndex], messages: [...prev[dmIndex].messages, newMessage] };
                return [...prev.slice(0, dmIndex), newDM, ...prev.slice(dmIndex + 1)];
            } else {
                return [...prev, { id: prev.length + 1, userId1: currentUserId, userId2: selectedUserId, messages: [newMessage] }];
            }
        });

        setText("");
        setTypingUser(selectedUserId);

        setTimeout(() => {
            const autoReply = {
                id: Date.now() + 1,
                userId: selectedUserId,
                content: "Réponse automatique !",
                date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            };

            // Save the auto-reply message to history
            addToHistorique({
                userId1: selectedUserId,
                userId2: currentUserId,
                ...autoReply,
            });

            setDmConversations(prev => {
                const dmIndex = prev.findIndex(
                    dm =>
                        (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                        (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
                );

                if (dmIndex !== -1) {
                    const newDM = { ...prev[dmIndex], messages: [...prev[dmIndex].messages, autoReply] };
                    return [...prev.slice(0, dmIndex), newDM, ...prev.slice(dmIndex + 1)];
                } else {
                    // Should not happen, but just in case
                    return [...prev, { id: prev.length + 1, userId1: selectedUserId, userId2: currentUserId, messages: [autoReply] }];
                }
            });

            setTypingUser(null);

            /**
             * Notification du message prive reçu seulement en hors focus
             */
            if (document.hidden && Notification.permission === "granted") {
                // Trouver le user qui a send le message
                const nomUser = users.find((u) => u.id === selectedUserId)?.name || "Utilisateur";
                new Notification(nomUser + " (DM)", {
                    body: autoReply.content,
                    icon: "/public/harmony.png",
                });
            }
        }, 1500);
    };

    const userDMs = dmConversations
        .filter(dm => dm.userId1 === currentUserId || dm.userId2 === currentUserId)
        .map(dm => {
            const otherUserId = dm.userId1 === currentUserId ? dm.userId2 : dm.userId1;
            const otherUser = getUserById(otherUserId);
            const lastMessage = dm.messages.at(-1);
            return { ...dm, otherUser, lastMessage };
        });

    const currentDM = getDM(currentUserId, selectedUserId) || { messages: [] };

    return (
        <div style={{ display: "flex", height: "100vh" }}>
            <aside style={{ width: "250px", borderRight: "1px solid #ccc", padding: "1rem" }}>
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
                            <div style={{ fontSize: "0.8rem", color: "gray" }}>
                                {dm.lastMessage ? dm.lastMessage.content : "Aucun message"}
                            </div>
                        </div>
                    </div>
                ))}
            </aside>

            <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <header style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}>
                    {getUserById(selectedUserId)?.name} {getUserById(selectedUserId)?.online ? "🟢" : "⚪"}
                </header>

                <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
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
                                <div style={{ fontSize: "0.7rem", color: "gray", textAlign: "right" }}>{m.date}</div>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {typingUser === selectedUserId && (
                    <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
                        {getUserById(typingUser)?.name} {t('enTraitDeTaper')}
                    </div>
                )}

                <div style={{ display: "flex", borderTop: "1px solid #ccc", padding: "0.5rem" }}>
                    <input
                        style={{ flex: 1, padding: "0.5rem" }}
                        value={text}
                        onChange={e => setText(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && sendMessage(text)}
                        placeholder={t('écrireMessage')}
                    />
                    <button onClick={() => sendMessage(text)} style={{ marginLeft: "0.5rem" }}>{t('send')}</button>
                </div>
            </main>
        </div>
    );
}