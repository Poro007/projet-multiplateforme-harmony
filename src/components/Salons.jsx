import { useState, useEffect } from "react";

export default function Salons() {
  const [users, setUsers] = useState([
    { id: "me", name: "Alex", online: true },
    { id: "Elon Musk", name: "Elon Musk", online: true },
  ]);

  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null); // utilisateur en train d'écrire
  const [text, setText] = useState("");

  const channelId = "general";
  const userId = "me";

  // Simule l'autre user qui change de présence aléatoirement
  useEffect(() => {
    const interval = setInterval(() => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === "Elon Musk" ? { ...u, online: Math.random() > 0.3 } : u
        )
      );
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = (msgText) => {
    if (!msgText.trim()) return;

    const newMsg = {
      id: Date.now(),
      userId,
      content: msgText,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, newMsg]);
    setText("");
    setTypingUser(null);

    setTypingUser("Elon Musk");
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          userId: "Elon Musk",
          content: "Réponse automatique",
          timestamp: Date.now(),
        },
      ]);
      setTypingUser(null);
    }, 1500);
  };


  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar utilisateurs */}
      <aside style={{ width: "250px", borderRight: "1px solid #ccc", padding: "1rem" }}>
        <h2>Utilisateurs</h2>
        {users.map((u) => (
          <div key={u.id} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: u.online ? "green" : "gray",
                display: "inline-block",
              }}
            />
            <span>{u.name}</span>
          </div>
        ))}
      </aside>

      {/* Zone de chat */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <header style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}># {channelId}</header>

        <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "0.5rem",
                marginBottom: "0.5rem",
              }}
            >
              {/* Avatar / Initiale */}
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: "#ccc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: "1rem",
                }}
              >
                {m.userId[0].toUpperCase()}
              </div>

              {/* Contenu du message */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                {/* Nom + éventuellement date */}
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <strong>{m.userId}</strong>
                  <span style={{ fontSize: "0.8rem", color: "gray" }}>
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Texte du message */}
                <div style={{ fontSize: "0.9rem", color: "#333", marginTop: "0.2rem" }}>
                  {m.content}
                </div>
              </div>
            </div>
          ))}
        </div>


        {/* Indicateur "en train d'écrire" */}
        {typingUser && (
          <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
            {typingUser} est en train d’écrire...
          </div>
        )}

        {/* Input pour écrire un message */}
        <div style={{ display: "flex", borderTop: "1px solid #ccc", padding: "0.5rem" }}>
          <input
            style={{ flex: 1, padding: "0.5rem" }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setTypingUser("Alex")}  // <-- ici on déclenche typing quand clique
            onBlur={() => setTypingUser(null)}     // <-- typing disparait si on sort de l'input
            placeholder="Écrire un message..."
            onKeyDown={(e) => e.key === "Enter" && sendMessage(text)}
          />
          <button onClick={() => sendMessage(text)} style={{ marginLeft: "0.5rem" }}>
            Envoyer
          </button>
        </div>
      </main>
    </div>
  );
}
