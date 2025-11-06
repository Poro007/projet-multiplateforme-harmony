import {useState, useEffect, useRef, useMemo, useContext} from "react";
import {useTranslation} from "react-i18next";
import { useChannel } from "../data/useDmChannel";
import {
    createMessage,
    getMessageByDmId,
    getDmsById,
    getOtherUserByDmId,
    updatePresence, sendTyping
} from "../data/apiManager";
import {UserContext} from "./contexts/UserContext.js";
import {useConnectionStatus} from "./contexts/connectionContext.jsx";

/**
 * Composant Messenger pour la gestion des messages directs entre utilisateurs.
 * @returns {JSX.Element}
 * @constructor
 */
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
    // le status online/offline du user
    const isOnline = useConnectionStatus();
    // array que je vais utiliser pour stocker les messages qui envoyés en offline.
    const listeMessageOffline = useRef([]);


    const seenIdsRef = useRef(new Set());

    const toArray = (x) => (Array.isArray(x) ? x : (Array.isArray(x?.data) ? x.data : []));



    // Traite les messages offline lors de la reconnexion
    useEffect(() => {
        if (isOnline) {
            envoieMessageOffline();
        }
    }, [isOnline]);


    // get tout les dms et messages du user
    useEffect(() => {
        if (!currentUserId) return;

        (async () => {
            try {
                const rawDms = await getDmsById(currentUserId, user.token);
                const dms = toArray(rawDms);
                const dataUsers = await getOtherUserByDmId(currentUserId, user.token);
                setUsers(toArray(dataUsers))

                const convs = await Promise.all(
                    dms.map(async (dm) => {
                        const rawMsgs = await getMessageByDmId(dm.id, user.token);   // GET /messages/{dmId}/message
                        const msgs = toArray(rawMsgs);
                        return {
                            id: dm.id,
                            userId1: dm.user_id1,
                            userId2: dm.user_id2,
                            dm_id: dm.id,
                            messages: msgs.map((m) => ({
                                id: m.id,
                                userId: m.user_id,
                                content: m.contenu,
                                date: new Date(m.date).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
                                dm_id: dm.id,
                            })),
                        };
                    })
                );

                convs.forEach(c => c.messages.sort((a, b) => new Date(a.date) - new Date(b.date)));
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
    }, [currentUserId, selectedUserId, user.token]);

    // Scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [dmConversations, selectedUserId]);

    const getUserById = (id) => users.find(u => u.id === id);

    const currentDM = useMemo(() => {
        return dmConversations.find(
            dm =>
                (dm.userId1 === currentUserId && dm.userId2 === selectedUserId) ||
                (dm.userId1 === selectedUserId && dm.userId2 === currentUserId)
        );
    }, [dmConversations, currentUserId, selectedUserId]);

    // Avoir le bon dmId
    const getDmId = (userId, otherUserId) => {
        const dm = dmConversations.find(
            d =>
                (d.userId1 === userId && d.userId2 === otherUserId) ||
                (d.userId1 === otherUserId && d.userId2 === userId)
        );
        return dm?.dm_id ?? null;
    };

    const channelId = getDmId(currentUserId, selectedUserId);

    // Nom du channel ex. dm.1
    const channelName = channelId ? "dm." + channelId : null;

    // abonnement au channel
    useChannel(channelName, (event) => {
        if (!currentUserId) return;

        // event peut être { message: {...} } OU directement {dm_id, user_id, isTyping...}
        const payload = event?.message ?? event;

        switch (payload.type) {
            case 'typing': {
                const fromId = payload.user_id;
                const isTypingFlag = !!payload.isTyping;

                if (fromId && fromId !== currentUserId) {
                    setTypingUser(isTypingFlag ? fromId : null);
                }
                return;
            }

            case 'presence': {
                const uid = payload.user_id;
                const present = !!payload.estPresent;

                if (uid && uid !== currentUserId) {
                    setUsers(prev =>
                        prev.map(u =>
                            u.id === uid ? { ...u, estOnline: present } : u
                        )
                    );
                }
                console.log('[presence]', payload);
                return;
            }

            case 'message': {
                if (!selectedUserId) return;

                const serverId = payload.id ?? null;
                if (serverId) seenIdsRef.current.add(serverId);

                const newMsg = {
                    id: serverId ?? Date.now(),
                    userId: payload.user_id ?? payload.userId,
                    content: payload.contenu ?? payload.content ?? "",
                    date: new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
                    userId1: currentUserId,
                    userId2: selectedUserId,
                    dm_id: payload.dm_id,
                };

                setDmConversations(prev => {
                    const idx = prev.findIndex(dm => dm.dm_id === payload.dm_id);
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
                            id: channelId,
                            userId1: currentUserId,
                            userId2: selectedUserId,
                            messages: [newMsg],
                        },
                    ];
                });
                return;
            }

            default:
                console.warn('[WS] event sans type connu', payload);
                return;
        }
    }, [".message.sent", ".presence.updated", ".typing.updated"]);

    // envoi message du client et réponse de l'api
    const sendMessage = async (msgText) => {
        if (!msgText.trim() || !selectedUserId) return;

        if (isOnline) {
            // message client
            await createMessage({
                dm_id: channelId,
                salon_id: null,
                user_id: currentUserId,
                contenu: msgText,
                type: "message"
            }, user.token);
            console.info("[Client] message créé");

            setText("");

            if (Notification.permission === "granted" && document.hidden) {
                // envoyer notification si l'utilisateur a activé les notifications
                if (user.user.get_notifications === true) {
                    new Notification(selectedUserId.name, {
                        body: "autoMessage",
                        icon: "harmony.png",
                    });
                }
            }
        } else {

            const offlineMessage = {
                dm_id: channelId,
                content: msgText,
            };

            listeMessageOffline.current.push(offlineMessage);

            setText('');

        }
    };

    // Liste contacts et dernier message
    const userDMs = dmConversations
        .map(dm => {
            const otherId = dm.userId1 === currentUserId ? dm.userId2 : dm.userId1;
            const otherUser = users.find(u => u.id === otherId);
            return { ...dm, otherUser, lastMessage: dm.messages.at(-1)};
        })
        .filter(dm => dm.otherUser);

    const currentDMView = currentDM || {messages: []};

    // envoi des messages stockés en offline lors de la reconnexion duh
    const envoieMessageOffline = async () => {
        if (listeMessageOffline.current.length === 0) return;
        alert(t('connectionRetour'))

        while (listeMessageOffline.current.length > 0) {
            const message = listeMessageOffline.current.shift();

            try {
                // On envoie le message au serveur
                await createMessage({
                    dm_id: message.dm_id,
                    salon_id: null,
                    user_id: currentUserId,
                    contenu: message.content,
                    channel_id: channelId,
                    type: "message"
                }, user.token);

                //log pour être sur que ca marche
                console.info('[Offline] Message sent:', message.content);

                // ne devrais pas être utiliser car on fait déja ca dans le CreateMessage....
                // echo.channel(`dm.${message.dm_id}`).whisper('message.sent', message);

            } catch (error) {
                // ne devrais pas arriver mais au cas où
                alert(error.message);

            }
        }
    };

    // Présence
    useEffect(() => {
        if (!currentUserId || !channelName) return;

        // true
        const payloadOn = {
            id: Date.now(),
            user_id: currentUserId,
            estPresent: true,
            channel: channelName,
            type: "presence"
        };

        updatePresence(currentUserId, payloadOn, user.token)

        // false
        return () => {
            const payloadOff = {
                ...payloadOn,
                id: Date.now() + 1,
                estPresent: false,
            };

            updatePresence(currentUserId, payloadOff, user.token)
        };
    }, [currentUserId, channelName, user.token]);

    const typingTimeoutRef = useRef(null);
    const [isTyping, setIsTyping] = useState(false);

    function notifyTyping(isTypingFlag) {
        if (!channelId || !channelName) return;
        const payload = {
            channel: channelName,
            user_id: currentUserId,
            isTyping: isTypingFlag,
            type: "typing"
        }
        sendTyping(channelId, payload, user.token)
            .catch(err => console.warn('[typing] send failed', err));
    }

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
                                backgroundColor: dm.otherUser.estOnline ? "green" : "gray",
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
                    {getUserById(selectedUserId)?.name} {getUserById(selectedUserId)?.estOnline ? "🟢" : "⚪"}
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
                        onChange={e => {
                            const newText = e.target.value;
                            setText(newText);

                            const nowTyping = newText.trim().length > 0;

                            if (nowTyping && !isTyping) {
                                setIsTyping(true);
                                notifyTyping(true);
                            }

                            if (!nowTyping && isTyping) {
                                setIsTyping(false);
                                notifyTyping(false);
                            }

                            if (typingTimeoutRef.current) {
                                clearTimeout(typingTimeoutRef.current);
                            }
                            if (nowTyping) {
                                typingTimeoutRef.current = setTimeout(() => {
                                    setIsTyping(false);
                                    notifyTyping(false);
                                }, 3000);
                            }
                        }}
                        onKeyDown={e => {
                            if (e.key === "Enter") {
                                sendMessage(text);
                                setIsTyping(false);
                                notifyTyping(false);
                            }
                        }}
                        placeholder={t('écrireMessage')}
                    />
                    <button onClick={() => sendMessage(text)} style={{marginLeft: "0.5rem"}}>{t('send')}</button>
                </div>
            </main>
        </div>
    );
}
