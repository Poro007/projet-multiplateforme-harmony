import { useState, useEffect, useRef } from "react";
import mockData from "../data/mocker.js";

export default function Salons() {
    const [users, setUsers] = useState(mockData.users);
    const [salons, setSalons] = useState(mockData.salons);
    const [messagesBySalon, setMessagesBySalon] = useState(mockData.messagesSalons);

    const [activeSalonId, setActiveSalonId] = useState(salons[0].id);
    const [typingUser, setTypingUser] = useState(null);
    const [text, setText] = useState("");
    const [addingSalon, setAddingSalon] = useState(false);
    const [newSalonName, setNewSalonName] = useState("");

    const [addingMember, setAddingMember] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState("");

    const userId = "1"; // Tom
    const messagesEndRef = useRef(null);

    const getColorFromString = (str) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return `hsl(${hash % 360}, 60%, 70%)`;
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

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messagesBySalon, activeSalonId]);

    useEffect(() => {
        const interval = setInterval(() => {
            setUsers((prev) =>
                prev.map((u) =>
                    u.id === "2" ? { ...u, online: Math.random() > 0.3 } : u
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
            date: new Date().toLocaleTimeString(),
        };

        setMessagesBySalon((prev) => ({
            ...prev,
            [activeSalonId]: [...(prev[activeSalonId] || []), newMsg],
        }));

        setText("");
        setTypingUser(null);

        setTypingUser("2");
        setTimeout(() => {
            setMessagesBySalon((prev) => ({
                ...prev,
                [activeSalonId]: [
                    ...(prev[activeSalonId] || []),
                    {
                        id: Date.now() + 1,
                        userId: "2",
                        content: "Réponse automatique !",
                        date: new Date().toLocaleTimeString(),
                    },
                ],
            }));
            setTypingUser(null);
        }, 1500);
    };

    const confirmAddSalon = () => {
        if (!newSalonName.trim()) return;

        const newId = String(Date.now());
        const newSalon = { id: newId, name: newSalonName.trim(), members: [userId] };

        setSalons((prev) => [...prev, newSalon]);
        setMessagesBySalon((prev) => ({ ...prev, [newId]: [] }));
        setActiveSalonId(newId);

        setAddingSalon(false);
        setNewSalonName("");
    };

    const confirmAddMember = () => {
        if (!selectedUserId) return;

        setSalons((prev) =>
            prev.map((s) =>
                s.id === activeSalonId
                    ? { ...s, members: [...(s.members || []), selectedUserId] }
                    : s
            )
        );

        setAddingMember(false);
        setSelectedUserId("");
    };

    const salonActif = salons.find((s) => s.id === activeSalonId);
    const availableUsers = users.filter(
        (u) => !(salonActif?.members || []).includes(u.id)
    );

    return (
        <div style={{ display: "flex", height: "100vh" }}>
            <aside
                style={{
                    width: "250px",
                    borderRight: "1px solid #ccc",
                    padding: "1rem",
                }}
            >
                <h2>Salons</h2>
                {salons.map((s) => (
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
                            onChange={(e) => setNewSalonName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && confirmAddSalon()}
                            style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
                            autoFocus
                        />
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button onClick={confirmAddSalon} style={{ flex: 1, padding: "0.5rem" }}>
                                Créer
                            </button>
                            <button
                                onClick={() => {
                                    setAddingSalon(false);
                                    setNewSalonName("");
                                }}
                                style={{ flex: 1, padding: "0.5rem" }}
                            >
                                Annuler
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
                        + Ajouter un salon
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

                    {addingMember ? (
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                            <select
                                value={selectedUserId}
                                onChange={(e) => setSelectedUserId(e.target.value)}
                                style={{ padding: "0.3rem" }}
                            >
                                <option value="">-- Choisir un membre --</option>
                                {availableUsers.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name}
                                    </option>
                                ))}
                            </select>
                            <button onClick={confirmAddMember}>Ajouter</button>
                            <button onClick={() => setAddingMember(false)}>Annuler</button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setAddingMember(true)}
                            style={{ padding: "0.3rem 0.6rem", cursor: "pointer" }}
                        >
                            + Ajouter des membres
                        </button>
                    )}
                </header>

                <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                    {(messagesBySalon[activeSalonId] || []).map((m) => {
                        const user = users.find((u) => u.id === m.userId) || {
                            id: m.userId,
                            name: m.userId,
                        };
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
                                    {user.name[0].toUpperCase()}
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
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {typingUser && (
                    <div style={{ padding: "0.5rem 1rem", color: "gray" }}>
                        {users.find((u) => u.id === typingUser)?.name} est en train d’écrire...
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