import { useState, useEffect, useRef } from "react";

const users = [
    { id: "me", name: "Tom" },
    { id: "elon", name: "Elon Musk" },
    { id: "bill", name: "Bill Gates" },
    { id: "steve", name: "Steve Jobs" },
];

const initialConversations = {
    elon: [
        { id: 1, userId: "elon", content: "Salut Tom", date: "10:15" },
        { id: 2, userId: "me", content: "Yo Elon, ça va ?", date: "10:16" },
    ],
    bill: [
        { id: 3, userId: "bill", content: "Hey Tom", date: "09:30" },
    ],
    steve: [],
};

export default function Messenger() {
    const [conversations, setConversations] = useState(initialConversations);
    const [selectedUser, setSelectedUser] = useState("elon");
    const [text, setText] = useState("");
    const [typingUser, setTypingUser] = useState(null);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [conversations, selectedUser]);

    const sendMessage = (msgText) => {
        if (!msgText.trim()) return;

        const newMsg = {
            id: Date.now(),
            userId: "me",
            content: msgText,
            date: new Date().toLocaleTimeString(),
        };

        setConversations((prev) => ({
            ...prev,
            [selectedUser]: [...(prev[selectedUser] || []), newMsg],
        }));
        setText("");

        setTypingUser(selectedUser);
        setTimeout(() => {
            const autoReply = {
                id: Date.now() + 1,
                userId: selectedUser,
                content: "Réponse automatique !",
                date: new Date().toLocaleTimeString(),
            };

            setConversations((prev) => ({
                ...prev,
                [selectedUser]: [...(prev[selectedUser] || []), autoReply],
            }));
            setTypingUser(null);

            /**
             * Notification du message prive reçu seulement en hors focus
             */
            if (document.hidden && Notification.permission === "granted") {
                // Trouver le user qui a send le message
                const nomUser = users.find((u) => u.id === selectedUser)?.name || "Utilisateur";
                new Notification(nomUser + " (DM)", {
                    body: autoReply.content,
                    icon: "/public/harmony.png",
                });
            }
        }, 1500);
    };


    return (
        <div style={{ display: "flex", height: "100vh" }}>
            <aside style={{ width: "250px", borderRight: "1px solid #ccc", padding: "1rem" }}>
                <h2>Contacts</h2>
                {users.filter((u) => u.id !== "me").map((u) => (
                    <div
                        key={u.id}
                        style={{
                            padding: "0.5rem",
                            cursor: "pointer",
                            border: selectedUser === u.id ? "1px solid #ccc" : "transparent",
                        }}
                        onClick={() => setSelectedUser(u.id)}
                    >
                        {u.name}
                    </div>
                ))}
            </aside>

            <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <header style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}>
                    {users.find((u) => u.id === selectedUser)?.name}
                </header>

                <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                    {(conversations[selectedUser] || []).map((m) => (
                        <div
                            key={m.id}
                            style={{
                                display: "flex",
                                justifyContent: m.userId === "me" ? "flex-end" : "flex-start",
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
                                <div style={{ fontSize: "0.7rem", color: "gray", textAlign: "right" }}>
                                    {m.date}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {typingUser === selectedUser && (
                    <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
                        {users.find((u) => u.id === typingUser)?.name} est en train d’écrire...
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
                        Envoyer
                    </button>
                </div>
            </main>
        </div>
    );
}