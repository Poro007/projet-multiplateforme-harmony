import React, { useRef, useEffect } from "react";

// Exemple de fonction utilitaire pour la couleur d'avatar
function getColorFromString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF)
        .toString(16)
        .toUpperCase();
    return "#" + "00000".substring(0, 6 - c.length) + c;
}

export default function SalonsMessages({
        messages = [],
        users = [],
        typingUser,
        onCreateDm,
    }) {
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const findUser = (id) => users.find(u => u.id === id);

    return (
        <>
            <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                {messages.map(m => {
                    const sender = findUser(m.userId);
                    return (
                        <div key={m.id} style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                            {/* avatar ... */}
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    {/* CLIC SUR LE NOM => window.confirm côté parent */}
                                    <button
                                        type="button"
                                        onClick={() => sender && onCreateDm?.(sender)}
                                        style={{
                                            background: "none",
                                            border: "none",
                                            padding: 0,
                                            margin: 0,
                                            cursor: "pointer",
                                            color: "#0a66c2",
                                            fontWeight: 600,
                                        }}
                                        title={`Créer un DM avec ${sender?.name ?? "?"}`}
                                    >
                                        {sender?.name ?? "?"}
                                    </button>

                                    <span style={{ fontSize: 12, color: "#888" }}>{m.date}</span>
                                </div>
                                <div>{m.content}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {typingUser && (
                <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
                    {users.find(u => u.id === typingUser)?.name || "Quelqu’un"} est en train d’écrire...
                </div>
            )}
        </>
    );
}
