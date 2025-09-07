import { useState, useEffect, useRef } from "react";

export default function Salons({user}) {
  const [users, setUsers] = useState([
    { id: "me", name: user, online: true },
    { id: "Elon Musk", name: "Elon Musk", online: true },
  ]);

  // Fonction pour donner une couleur stable à chaque user
  const getColorFromString = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return `hsl(${hash % 360}, 60%, 70%)`;
  };

  // Messages pré-remplis
  const [messages, setMessages] = useState([
    {
      id: 1,
      userId: "Elon Musk",
      content: "Salut",
      date: new Date(Date.now() - 1000 * 60 * 5).toLocaleTimeString(),
    },
    {
      id: 2,
      userId: "me",
      content: "Yo Elon, ça va ?",
      date: new Date(Date.now() - 1000 * 60 * 4).toLocaleTimeString(),
    },
    {
      id: 3,
      userId: "Elon Musk",
      content: "comme-ci, comme ca",
      date: new Date(Date.now() - 1000 * 60 * 2).toLocaleTimeString(),
    },
  ]);

  const [typingUser, setTypingUser] = useState(null);
  const [text, setText] = useState("");

  const channelId = "general";
  const userId = "me";

  // Ref pour auto-scroll
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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

  // Fonction pour envoyer un message
  const sendMessage = (msgText) => {
    if (!msgText.trim()) return;

    const newMsg = {
      id: Date.now(),
      userId,
      content: msgText,
      date: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, newMsg]);
    setText("");
    setTypingUser(null);

    // Simule Elon qui répond après 1.5s
    setTypingUser("Elon Musk");
    setTimeout(() => {
      const autoReply = {
        id: Date.now() + 1,
        userId: "Elon Musk",
        content: "Réponse automatique !",
        date: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [...prev, autoReply]);
      setTypingUser(null);

      /**
       * Notification du message reçu seulement en hors focus
       */
      if (document.hidden && Notification.permission === "granted") {
        new Notification(autoReply.userId, {
          body: autoReply.content,
          icon: "/public/harmony.png",
        });
      }
    }, 1500);


  };

  return (
    <div style={{ display: "flex", height: "100vh"}}>
      <aside
        style={{
          width: "250px",
          borderRight: "1px solid #ccc",
          padding: "1rem",
        }}>
        <h2>Utilisateurs</h2>
        {users.map((u) => (
          <div
            key={u.id}
            style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: u.online ? "green" : "gray",
                display: "inline-block"}}/>
            <span>{u.name}</span>
          </div>
        ))}
      </aside>

      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <header
          style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}
        >
          # {channelId}
        </header>

        <div
          style={{ flex: 1, padding: "1rem", overflowY: "auto" }}
        >
          {messages.map((m) => (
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
                  backgroundColor: getColorFromString(m.userId),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  marginRight: "0.75rem",
                  flexShrink: 0,
                }}
              >
                {m.userId[0].toUpperCase()}
              </div>

              <div>
                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    alignItems: "center",
                  }}
                >
                  <strong>{m.userId}</strong>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "gray",
                    }}
                  >
                    {m.date}
                  </span>
                </div>
                <div>{m.content}</div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {typingUser && (
          <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
            {typingUser} est en train d’écrire...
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
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setTypingUser(user)}
            onBlur={() => setTypingUser(null)}
            placeholder="Écrire un message..."
            onKeyDown={(e) => e.key === "Enter" && sendMessage(text)}
          />
          <button
            onClick={() => sendMessage(text)}
            style={{ marginLeft: "0.5rem" }}
          >
            Envoyer
          </button>
        </div>
      </main>
    </div>
  );
}
