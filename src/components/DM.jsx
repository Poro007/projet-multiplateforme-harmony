import {useState, useEffect, useRef, useMemo} from "react";
import {getHistorique, addToHistorique, getUserInfo, getUsers} from "../data/historiqueManager.js";
import {useTranslation} from "react-i18next";
import { useChannel } from "../data/useDmChannel";
import axios from "axios";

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

    const seenIdsRef = useRef(new Set());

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

    useEffect(() => {
        const historique = getHistorique();
        const dmEntries = historique.filter(e => e.userId1 && e.userId2 && e.userId);

        const convMap = {};
        dmEntries.forEach(entry => {
            const key = [entry.userId1, entry.userId2].sort().join("-");
            if (!convMap[key]) {
                convMap[key] = {
                    id: key,
                    userId1: entry.userId1,
                    userId2: entry.userId2,
                    messages: [],
                    dm_id: entry.dm_id ?? null,
                };
            }
            if (!convMap[key].messages.find(m => m.id === entry.id)) {
                convMap[key].messages.push({
                    id: entry.id,
                    userId: entry.userId,
                    content: entry.content,
                    date: entry.date,
                    dm_id: entry.dm_id ?? null,
                });
                if (!convMap[key].dm_id && entry.dm_id != null) {
                    convMap[key].dm_id = entry.dm_id;
                }
            }
        });

        const allDMs = Object.values(convMap).filter(
            dm => dm.userId1 === currentUserId || dm.userId2 === currentUserId
        );
        allDMs.forEach(dm => dm.messages.sort((a, b) => a.id - b.id));
        setDmConversations(allDMs);

        if (!selectedUserId || !allDMs.some(dm => [dm.userId1, dm.userId2].includes(selectedUserId))) {
            if (allDMs.length > 0) {
                const firstOther = allDMs[0].userId1 === currentUserId ? allDMs[0].userId2 : allDMs[0].userId1;
                setSelectedUserId(firstOther);
            } else {
                setSelectedUserId("");
            }
        }
        // eslint-disable-next-line
    }, [currentUserId]);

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

    const activeDmId =
        currentDM?.dm_id ??
        currentDM?.messages?.find(m => m.dm_id != null)?.dm_id ??
        null;

    // Fallback si pas de dm_id: dm.pair.{minId}.{maxId}
    const pairKeySorted = useMemo(() => {
        if (!currentUserId || !selectedUserId) return null;
        const a = Number(currentUserId), b = Number(selectedUserId);
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        return `${lo}.${hi}`;
    }, [currentUserId, selectedUserId]);

    const activeChannelName = useMemo(() => {
        const name = activeDmId ? `dm.${activeDmId}` : (pairKeySorted ? `dm.pair.${pairKeySorted}` : null);
        console.info("[WS] activeChannelName =", name, "(dm_id:", activeDmId, "pair:", pairKeySorted, ")");
        return name;
    }, [activeDmId, pairKeySorted]);

    // 🔗 ABONNEMENT WEBSOCKET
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
            dm_id: message.dm_id ?? activeDmId ?? null,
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
                console.info("[WS] message ajouté @index", idx, "->", newMsg);
                return copy;
            }
            console.info("[WS] conv inexistante → création & ajout ->", newMsg);
            return [
                ...prev,
                {
                    id: [currentUserId, selectedUserId].sort().join("-"),
                    userId1: currentUserId,
                    userId2: selectedUserId,
                    dm_id: newMsg.dm_id ?? null,
                    messages: [newMsg],
                },
            ];
        });
    });

    // envoi message
    const sendMessage = async (msgText) => {
        if (!msgText.trim() || !selectedUserId) return;

        const newMessage = {
            id: Date.now(),
            userId: currentUserId,
            content: msgText,
            date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
            userId1: currentUserId,
            userId2: selectedUserId,
            dm_id: activeDmId ?? null,
        };

        console.info("[UI] sendMessage →", { to: selectedUserId, dmId: activeDmId, channel: activeChannelName, content: msgText });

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
                if (!newDM.dm_id && activeDmId != null) newDM.dm_id = activeDmId;
                   console.info("[UI] message local ajouté @index", dmIndex);
                return [...prev.slice(0, dmIndex), newDM, ...prev.slice(dmIndex + 1)];
            } else {
                console.info("[UI] création conv + ajout message local");
                return [...prev, {id: key, userId1: currentUserId, userId2: selectedUserId, messages: [newMessage], dm_id: activeDmId ?? null}];
            }
        });

        setText("");
        setTypingUser(selectedUserId);
    };

    const userDMs = dmConversations
        .map(dm => {
            const otherUserId = dm.userId1 === currentUserId ? dm.userId2 : dm.userId1;
            const otherUser = getUserById(otherUserId);
            const lastMessage = dm.messages.at(-1);
            return {...dm, otherUser, lastMessage};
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
