import {useState, useEffect, useRef, useMemo, useContext} from "react";
import {useTranslation} from "react-i18next";
import { useChannel } from "../data/useDmChannel";
import {createMessage, getMessageByDmId, getDmsById, getOtherUserByDmId} from "../data/apiManager";
import {UserContext} from "./contexts/UserContext.js";

export default function Messenger() {
    const {t} = useTranslation();

    const {user} = useContext(UserContext);
    const currentUserId = user.user.id;

    const [users, setUsers] = useState([]);
    const [dmConversations, setDmConversations] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState("");
    const [text, setText] = useState("");
    const [typingUser, setTypingUser] = useState(null);
    const messagesEndRef = useRef(null);

    const seenIdsRef = useRef(new Set());

    const toArray = (x) => (Array.isArray(x) ? x : (Array.isArray(x?.data) ? x.data : []));

    useEffect(() => {
        if (!currentUserId) return;

        (async () => {
            try {
                const rawDms = await getDmsById(currentUserId);
                const dms = toArray(rawDms);
                const dataUsers = await getOtherUserByDmId(currentUserId);
                setUsers(toArray(dataUsers))

                const convs = await Promise.all(
                    dms.map(async (dm) => {
                        const rawMsgs = await getMessageByDmId(dm.id);   // GET /messages/{dmId}/message
                        const msgs = toArray(rawMsgs);
                        return {
                            id: dm.id,
                            userId1: dm.user_id1,
                            userId2: dm.user_id2,
                            dm_id: dm.id,
                            messages: msgs.map((m, i) => ({
                                id: m.id,
                                userId: m.user_id,
                                content: m.contenu,
                                date: m.date,
                                dm_id: dm.id,
                            })),
                        };
                    })
                );

                convs.forEach(c => c.messages.sort((a,b) => new Date(a.date) - new Date(b.date)));
                setDmConversations(convs);

                if (!selectedUserId && convs.length) {
                    const first = convs[0];
                    setSelectedUserId(first.userId1 === currentUserId ? first.userId2 : first.userId1);
                }
            } catch (e) {
                console.error("[BOOT] load error:", e);
                setDmConversations([]); // évite l'état bancal
            }
        })();
    }, [currentUserId]);

    // Online - offline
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

    // Scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [dmConversations, selectedUserId]);

    const getUserById = (id) => users.find(u => u.id === id);

    const getDM = (userId1, userId2) => {
        return dmConversations.find(
            dm =>
                (dm.userId1 === userId1 && dm.userId2 === userId2) ||
                (dm.userId1 === userId2 && dm.userId2 === userId1)
        );
    };

    const currentDM = useMemo(() => {
        return getDM(currentUserId, selectedUserId);
    }, [dmConversations, currentUserId, selectedUserId]);

    const activeChannelName = `dm.${currentUserId}`;

    //  ws
    useChannel(activeChannelName, ({ message }) => {
        if (!message) {
            console.warn("[WS] event payload sans 'message'");
            return;
        }
        const serverId = message.id ?? null;
        if (serverId && seenIdsRef.current.has(serverId)) {
            console.info("[WS] message déjà vu (skip):", serverId);
            return;
        }
        if (serverId) seenIdsRef.current.add(serverId);

        const newMsg = {
            id: serverId ?? Date.now(),
            userId: message.user_id ?? message.userId,
            content: message.contenu ?? message.content ?? "",
            date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
            userId1: currentUserId,
            userId2: selectedUserId,
            dm_id: currentUserId,
        };

        setDmConversations(prev => {
            const idx = prev.findIndex(
                dm =>
                    (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                    (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
            );
            if (idx !== -1) {
                const copy = [...prev];
                copy[idx] = {
                    ...copy[idx],
                    dm_id: copy[idx].dm_id ?? newMsg.dm_id,
                    messages: [...copy[idx].messages, newMsg],
                };
                return copy;
            }
            return [
                ...prev,
                {
                    id: [currentUserId, selectedUserId].sort().join("-"),
                    userId1: currentUserId,
                    userId2: selectedUserId,
                    dm_id: currentUserId,
                    messages: [newMsg],
                },
            ];
        });

    }, [".message.sent"]);

    // envoi message
    const sendMessage = async (msgText) => {
        if (!msgText.trim() || !selectedUserId) return;

        const newMessage = {
            dm_id: currentUserId,
            user_id: currentUserId,
            contenu: msgText,
            channel_id: currentUserId,
        }

        const data = await createMessage(newMessage);
        console.info("[Client] createMessage ok:", data);

        /*
        setDmConversations(prev => {
            const dmIndex = prev.findIndex(
                dm =>
                    (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                    (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
            );
            if (dmIndex !== -1) {
                const newDM = {
                    ...prev[dmIndex],
                    dm_id: currentUserId,
                    messages: [...prev[dmIndex].messages, newMessage]
                };
                return [...prev.slice(0, dmIndex), newDM, ...prev.slice(dmIndex + 1)];
            } else {
                return [...prev, {
                    userId1: currentUserId,
                    userId2: selectedUserId,
                    dm_id: currentUserId,
                    messages: [newMessage],
                    date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
                }];
            }
        });*/
        setText("");
        setTypingUser(selectedUserId);

        await createMessage({
            dm_id: currentUserId,
            user_id: selectedUserId,
            contenu: "Okay Garmin.",
            channel_id: currentUserId,
        });

        setText("");
        setTypingUser(currentUserId);

    };

    const userDMs = dmConversations
        .map(dm => {
            const otherId = dm.userId1 === currentUserId ? dm.userId2 : dm.userId1;
            const otherUser = users.find(u => u.id === otherId);
            return { ...dm, otherUser, lastMessage: dm.messages.at(-1) };
        })
        .filter(dm => dm.otherUser);

    const currentDMView = currentDM || {messages: []};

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
                    {currentDMView.messages.map(m => (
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
