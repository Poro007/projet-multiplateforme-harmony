import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {getMessages, getSalons, getUsers} from "../data/apiManager.js";

export default function AdminPanel() {
    const [users, setUsers] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [messages, setMessages] = useState([]);
    const [activeSection, setActiveSection] = useState(null);
    const { t } = useTranslation();

    const loadUsers = async () => {
        const data = await getUsers();
        setUsers(data);
        setActiveSection("users");
    };

    const loadRooms = async () => {
        const data = await getSalons();
        setRooms(data);
        setActiveSection("rooms");
    };

    const loadMessages = async () => {
        const data = await getMessages();
        setMessages(data);
        setActiveSection("messages");
    };

    const deleteUser = async (id) => {
        if (!window.confirm("Supprimer cet utilisateur ?")) return;
        await fetch(`http://localhost:8000/api/user/${id}`, { method: "DELETE" });
        setUsers(users.filter(u => u.id !== id));
    };

    const deleteRoom = async (id) => {
        if (!window.confirm("Supprimer ce salon ?")) return;
        await fetch(`http://localhost:8000/api/salons/${id}`, { method: "DELETE" });
        setRooms(rooms.filter(r => r.id !== id));
    };

    const deleteMessage = async (id) => {
        if (!window.confirm("Supprimer ce message ?")) return;
        await fetch(`http://localhost:8000/api/messages/${id}`, { method: "DELETE" });
        setMessages(messages.filter(m => m.id !== id));
    };

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold mb-6">{t("menuAdmin")}</h1>

            <div className="flex gap-4">
                <button
                    onClick={loadUsers}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded shadow"
                >
                    {t("users")}
                </button>
                <button
                    onClick={loadRooms}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded shadow"
                >
                    {t("salons")}
                </button>
                <button
                    onClick={loadMessages}
                    className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded shadow"
                >
                    {t("message")}
                </button>
            </div>

            {activeSection === "users" && (
                <section>
                    <h2 className="text-2xl font-semibold mb-4">{t("users")}</h2>
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <ul>
                            {users.map(user => (
                                <li
                                    key={user.id}
                                    className="flex justify-between items-center p-4 border-b last:border-b-0"
                                >
                                    <span>{user.name}</span>
                                    <button
                                        onClick={() => deleteUser(user.id)}
                                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                                    >
                                        {t("delete")}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {activeSection === "rooms" && (
                <section>
                    <h2 className="text-2xl font-semibold mb-4">{t("salons")}</h2>
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <ul>
                            {rooms.map(room => (
                                <li
                                    key={room.id}
                                    className="flex justify-between items-center p-4 border-b last:border-b-0"
                                >
                                    <span>{room.name}</span>
                                    <button
                                        onClick={() => deleteRoom(room.id)}
                                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                                    >
                                        {t("delete")}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {activeSection === "messages" && (
                <section>
                    <h2 className="text-2xl font-semibold mb-4">{t("message")}</h2>
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <ul>
                            {messages.map(msg => (
                                <li
                                    key={msg.id}
                                    className="flex justify-between items-center p-4 border-b last:border-b-0"
                                >
                                    <div>
                                        <span className="font-semibold">{msg.user}:</span> {msg.content}
                                    </div>
                                    <button
                                        onClick={() => deleteMessage(msg.id)}
                                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                                    >
                                        {t("delete")}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </div>
    );
}