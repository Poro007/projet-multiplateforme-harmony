import {useState, useEffect, useRef, useMemo} from "react";
import {getHistorique, addToHistorique, getUserInfo, getUsers} from "../data/historiqueManager.js";
import {useTranslation} from "react-i18next";
import SalonList from "./Salons/SalonList.jsx";
import SalonHeader from "./Salons/SalonHeader.jsx";
import SalonMembers from "./Salons/SalonMembers.jsx";
import ChatInput from "./Shared/ChatInput.jsx";
import SalonsMessages from "./Salons/SalonsMessages.jsx";
import {
    addMemberToSalon, createDm, createMessage,
    createSalon, getDmsById, getMessageBySalonId,
    getNonMembersBySalon,
    getSalonsById,
    getSalonsByUser, getUserById,
    getUserBySalon
} from "../data/apiManager.js";
import {useContext} from "react";
import {UserContext} from "./contexts/UserContext.js";
import {useChannel} from "../data/useDmChannel.js";

/**
 * Composant principal de gestion des salons de discussion.
 * Permet de créer des salons, d'envoyer des messages, d'ajouter des membres.
 * Simule la présence en ligne/offline des utilisateurs.
 * @returns {JSX.Element}
 * @constructor
 */
export default function Salons() {
    const currentUser = getUserInfo();
    const {t} = useTranslation();
    const [userSalons, setUserSalons] = useState([]);

    const {user} = useContext(UserContext);
    const userId = user.user.id;
    // Utilisateurs (avec présence simulée)
    const [users, setUsers] = useState(() =>
        getUsers().map(u => ({...u, online: true}))
    );

    // Salons/messages depuis l'historique partagé
    const [salons, setSalons] = useState([]);
    const [messagesBySalon, setMessagesBySalon] = useState({});

    // UI states
    const [activeSalonId, setActiveSalonId] = useState("");
    const [typingUser, setTypingUser] = useState(null);
    const [text, setText] = useState("");
    const [addingSalon, setAddingSalon] = useState(false);
    const [newSalonName, setNewSalonName] = useState("");
    const [addingMember, setAddingMember] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState("");

    const messagesEndRef = useRef(null);

    const [setReloadHistorique] = useState(0);

    // Logique ws

    // Nom du channel ex. dm.13
    const salonChannelName = useMemo(() => {
        if (!activeSalonId) return null;
        return `salon.${String(activeSalonId)}`;
    }, [activeSalonId]);

    const seenSalonMsgIdsRef = useRef(new Set());

    useChannel(salonChannelName, ({ message }) => {
        if (!activeSalonId) return;

        const {
            id,
            user_id,
            contenu,
            date,
            salon_id,
        } = message;

        // Anti-doublon
        if (id && seenSalonMsgIdsRef.current.has(id)) return;
        if (id) seenSalonMsgIdsRef.current.add(id);

        const newMsg = {
            id: id ?? Date.now(),
            userId: user_id,
            content: contenu ?? "",
            rawDate: date ?? new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}),
            salonId: salon_id,
        };

        setMessagesBySalon(prev => {
            const list = prev[salon_id] ?? [];

            const next = { ...prev, [salon_id]: [...list, newMsg] };

            next[salon_id].sort((a, b) => new Date(a.date) - new Date(b.date));
            return next;
        });
    }, [".message.sent"]);


    // Charge salons/messages depuis l'historique commun
    // On garde l'historique pour le moment, mais normalement les messages devrait pas être la.
    useEffect(() => {
        const historique = getHistorique();
        let salonsFromHistory = [];
        let messagesFromHistory = {};
        let addMembersFromHistory = [];

        historique.forEach(entry => {
            if (entry.type === "salon") {
                if (!salonsFromHistory.find(s => s.id === entry.id)) {
                    salonsFromHistory.push({
                        id: entry.id,
                        name: entry.name,
                        members: entry.members,
                    });
                }
            } else if (entry.type === "add_member") {
                addMembersFromHistory.push(entry);
            } else if (entry.salonId) {
                messagesFromHistory[entry.salonId] = messagesFromHistory[entry.salonId] || [];
                if (!messagesFromHistory[entry.salonId].some(msg => msg.id === entry.id)) {
                    messagesFromHistory[entry.salonId].push(entry);
                }
            }
        });

        // Applique les ajouts de membres
        addMembersFromHistory.forEach(add => {
            let idx = salonsFromHistory.findIndex(s => s.id === add.salonId);
            if (idx !== -1 && !salonsFromHistory[idx].members.includes(add.userId)) {
                salonsFromHistory[idx].members = [...salonsFromHistory[idx].members, add.userId];
            }
        });

        setSalons(salonsFromHistory);
        setMessagesBySalon(messagesFromHistory);
    }, []);

    useEffect(() => {
        async function fetchSalons() {
            const result = await getSalonsByUser(userId, user.token);
            setUserSalons(result?.data);
        }

        fetchSalons();
    }, [userId, user.token]);

    // Salon actif par défaut
    useEffect(() => {
        if (!userSalons.find(s => s.id === activeSalonId)) {
            setActiveSalonId(userSalons[0]?.id || "");
        }
        // eslint-disable-next-line
    }, [salons, userId]);

    // Scroll auto
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [messagesBySalon, activeSalonId]);

    // Simule la présence online/offline
    useEffect(() => {
        const interval = setInterval(() => {
            setUsers(prev =>
                prev.map(u =>
                    u.id !== userId ? {...u, online: Math.random() > 0.3} : {...u, online: true}
                )
            );
        }, 5000);
        return () => clearInterval(interval);
    }, [userId]);

    // Couleur avatar
    const getColorFromString = (str) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return `hsl(${hash % 360}, 60%, 70%)`;
    };

    // Création d'un salon (l'utilisateur connecté est automatiquement membre du salon)
    const confirmAddSalon = async () => {
        if (!newSalonName.trim()) return;
        const newSalon = {name: newSalonName.trim()};
        const userId = user.user.id;

        const createdSalon = await createSalon(newSalon, user?.token);
        const newSalownId = createdSalon.data.id;
        console.log("igkms created", createdSalon.data.id);
        const addMember = await addMemberToSalon(newSalownId, userId, user?.token);
        if (addMember.error) {
            console.log("igkms error adding member to salon:", addMember.error);
            return;
        }
        setUserSalons(prev => [...prev, createdSalon.data]);
        setActiveSalonId(createdSalon.data.id);
        setAddingSalon(false);
        setNewSalonName("");
    };

    // Ajout de membre (sauvegardé dans l'historique)
    const confirmAddMember = async () => {
        if (!selectedUserId || !activeSalonId) return null;
        //Ici ont rajoutent les gens à l'api
        const addedMember = await addMemberToSalon(activeSalonId, selectedUserId, user.token);
        if (addedMember.error) {
            //wont EVER happen because the api isn't shitty.
            console.log("igkms: error adding member to salon:", addedMember.error);
            return;
        }

        // Rafraîchir les membres et les utilisateurs disponibles
        const membersResult = await getUserBySalon(activeSalonId, user.token);
        setSalonMembers(membersResult?.data || []);

        const availableResult = await getNonMembersBySalon(activeSalonId, user.token);
        setAvailableUsers(availableResult?.data || []);

        setAddingMember(false);
        setSelectedUserId("");
    };

    const [salonMembers, setSalonMembers] = useState([]);


    useEffect(() => {
        if (!activeSalonId) return;

        async function fetchSalonMembers() {
            if (activeSalonId) {
                const result = await getUserBySalon(activeSalonId, user.token);
                setSalonMembers(result?.data || []);
            }
        }
        fetchSalonMembers();
    }, [activeSalonId]);


    // Utilisateurs disponibles pour l'ajout (ceux qui ne sont pas déjà membres du salon actif)

    const [availableUsers, setAvailableUsers] = useState([]);

    useEffect(() => {
        async function fetchAvailableUsers() {
            const result = await getNonMembersBySalon(activeSalonId, user.token);
            setAvailableUsers(result?.data || []);

            // GET Messages salon
            await (async () => {
                try {
                    const res = await getMessageBySalonId(activeSalonId);
                    const arr = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);



                    const messages = arr.map(m => (
                        {
                        id: m.id,
                        userId: m.user_id,
                        content: m.contenu,
                        date: m.date || new Date().toISOString(),
                        salonId: activeSalonId,
                    }));

                    messages.sort((a, b) => new Date(a.date) - new Date(b.date));

                    setMessagesBySalon(prev => ({
                        ...prev,
                        [activeSalonId]: messages,
                    }));
                } catch (e) {
                    console.error("[SALON] getMessageBySalonId failed:", e);
                    setMessagesBySalon(prev => ({...prev, [activeSalonId]: []}));
                }
            })();
        }
        //just called to be called so the caller is called and is initated
        fetchAvailableUsers();
    }, [activeSalonId, user.token]);

    const salonActif = getSalonsById(activeSalonId, user.token);

    const handleCreateDm = async (otherUser) => {
        const ok = window.confirm(`Créer un DM avec ${otherUser.name} ?`);
        if (!ok) return;

        const res = await createDm({ user_id1: userId, user_id2: otherUser.id });
        console.log(res)
    };

    const sendSalonMessage = async (text) => {
        await createMessage({
            dm_id:null,
            salon_id: activeSalonId,
            user_id: userId,
            contenu: text,
            channel_id: activeSalonId,
        });
        console.info("[Client] message créé");
    };


    return (
        <div style={{display: "flex", height: "100vh"}}>
            <aside style={{width: "250px", borderRight: "1px solid #ccc", padding: "1rem"}}>
                <SalonList
                    userSalons={userSalons}
                    activeSalonId={activeSalonId}
                    setActiveSalonId={setActiveSalonId}
                    addingSalon={addingSalon}
                    setAddingSalon={setAddingSalon}
                    newSalonName={newSalonName}
                    setNewSalonName={setNewSalonName}
                    confirmAddSalon={confirmAddSalon}
                    t={t}
                />
            </aside>
            <main>
                <SalonHeader salonActif={salonActif} currentUser={currentUser} users={users} userId={userId} t={t}/>
                <SalonMembers salonMembers={salonMembers} t={t} currentUserId={userId}
                              onStartDm={handleCreateDm}/>
                <SalonsMessages messages={(messagesBySalon[activeSalonId] || []).map(m => ({
                    ...m,
                    date: new Date(m.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                }))} salonMembers={salonMembers}
                                getColorFromString={getColorFromString}/>
                {typingUser && (
                    <div style={{fontStyle: "italic", color: "#888", margin: "0.5rem 0"}}>
                        {users.find(u => u.id === typingUser)?.name} {t("ecrit")}
                    </div>
                )}

                <ChatInput text={text} setText={setText} sendMessage={sendSalonMessage} t={t}/>

                {addingMember ? (
                    <div style={{marginLeft: "1rem", display: "flex", gap: "0.5rem"}}>
                        <select
                            value={selectedUserId}
                            onChange={e => setSelectedUserId(e.target.value)}
                            style={{padding: "0.3rem"}}
                        >
                            <option value="">-- Choisir un membre --</option>
                            {availableUsers.map(u => (
                                <option key={u.id} value={u.id}>
                                    {u.name}
                                </option>
                            ))}
                        </select>
                        <button onClick={confirmAddMember}>{t('ajouter')}</button>
                        <button onClick={() => setAddingMember(false)}>{t('annuler')}</button>
                    </div>
                ) : (
                    <button
                        onClick={() => setAddingMember(true)}
                        style={{marginLeft: "0.5rem", padding: "0.3rem 0.6rem", cursor: "pointer"}}
                    >
                        {t('rajoter')}
                    </button>
                )}
            </main>
        </div>
    );
}