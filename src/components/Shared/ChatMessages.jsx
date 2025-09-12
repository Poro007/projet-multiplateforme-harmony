
import React from "react";
export default function ChatMessages({ messages, users, currentUserId, typingUser, t, messagesEndRef }) {
    return (
        <>
            <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                {messages.map(m => {
                    const sender = users.find(u => u.id === m.userId);
                    return (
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
                    );
                })}
                <div ref={messagesEndRef} />
            </div>
            {typingUser && (
                <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
                    {users.find(u => u.id === typingUser)?.name || "Quelqu’un"} {t("typing")}
                </div>
            )}
        </>
    );
}