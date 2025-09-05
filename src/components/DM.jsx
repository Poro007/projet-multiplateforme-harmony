import { useState, useEffect, useRef } from "react";
import mockData from "../data/mocker.js";
import {useTranslation} from "react-i18next";

export default function Messenger() {
    const currentUserId = "1";
    const [dmConversations, setDmConversations] = useState(mockData.dm);
    const [selectedUserId, setSelectedUserId] = useState("2");
    const [text, setText] = useState("");
    const [typingUser, setTypingUser] = useState(null);

    const messagesEndRef = useRef(null);

    const { t } = useTranslation();

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [dmConversations, selectedUserId]);

    const getUserById = (id) => mockData.users.find((u) => u.id === id);

    const getDM = (userId1, userId2) => {
        return dmConversations.find(
            (dm) =>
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

        setDmConversations((prev) => {
            const dmIndex = prev.findIndex(
                (dm) =>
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

            setDmConversations((prev) => {
                const dmIndex = prev.findIndex(
                    (dm) =>
                        (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                        (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
                );

                const newDM = { ...prev[dmIndex], messages: [...prev[dmIndex].messages, autoReply] };
                return [...prev.slice(0, dmIndex), newDM, ...prev.slice(dmIndex + 1)];
            });

            setTypingUser(null);
        }, 1500);
    };

    const userDMs = dmConversations
        .filter((dm) => dm.userId1 === currentUserId || dm.userId2 === currentUserId)
        .map((dm) => {
            const otherUserId = dm.userId1 === currentUserId ? dm.userId2 : dm.userId1;
            const otherUser = getUserById(otherUserId);
            const lastMessage = dm.messages.at(-1);
            return { ...dm, otherUser, lastMessage };
        });

    const currentDM = getDM(currentUserId, selectedUserId) || { messages: [] };

    return (
        <div style={{ display: "flex", height: "100vh" }}>
            <aside style={{ width: "250px", borderRight: "1px solid #ccc", padding: "1rem" }}>
                <h2>{t('contacts')}</h2>
                {userDMs.map((dm) => (
                    <div
                        key={dm.id}
                        style={{
                            padding: "0.5rem",
                            cursor: "pointer",
                            border: selectedUserId === dm.otherUser.id ? "1px solid #ccc" : "transparent",
                        }}
                        onClick={() => setSelectedUserId(dm.otherUser.id)}
                    >
                        <div>{dm.otherUser.name}</div>
                        <div style={{ fontSize: "0.8rem", color: "gray" }}>
                            {dm.lastMessage ? dm.lastMessage.content : "Aucun message"}
                        </div>
                    </div>
                ))}
            </aside>

            <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <header style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}>
                    {getUserById(selectedUserId)?.name}
                </header>

                <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                    {currentDM.messages.map((m) => (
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
                        {getUserById(typingUser)?.name} est en train d’écrire...
                    </div>
                )}

                <div style={{ display: "flex", borderTop: "1px solid #ccc", padding: "0.5rem" }}>
                    <input
                        style={{ flex: 1, padding: "0.5rem" }}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendMessage(text)}
                        placeholder="Écrire un message..."
                    />
                    <button onClick={() => sendMessage(text)} style={{ marginLeft: "0.5rem" }}>
                        {t('send')}
                    </button>
                </div>
            </main>
        </div>
    );
}
