import React, { useState, useContext } from "react";
import { useTranslation } from "react-i18next";
import { getMessages, getSalons, getUsers } from "../data/apiManager.js";
import { UserContext } from "./contexts/UserContext.js";

export default function AdminPanel() {
    const { t } = useTranslation();
    const { user } = useContext(UserContext);
    const token = user?.token;

    const [users, setUsers] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [messages, setMessages] = useState([]);
    const [activeSection, setActiveSection] = useState(null);

    const loadUsers = async () => {
        try {
            const response = await getUsers(token);
            setUsers(response.data);
            setActiveSection("users");
        } catch (error) {
            console.error("Erreur lors du chargement des utilisateurs :", error);
        }
    };

    const loadRooms = async () => {
        try {
            const response = await getSalons(token);
            setRooms(response.data);
            setActiveSection("rooms");
        } catch (error) {
            console.error("Erreur lors du chargement des salons :", error);
        }
    };

    const loadMessages = async () => {
        try {
            const response = await getMessages(token);
            setMessages(response.data);
            setActiveSection("messages");
        } catch (error) {
            console.error("Erreur lors du chargement des messages :", error);
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm("Supprimer cet utilisateur ?")) return;
        await fetch(`http://localhost:8000/api/user/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(users.filter(u => u.id !== id));
    };

    const deleteRoom = async (id) => {
        if (!window.confirm("Supprimer ce salon ?")) return;
        await fetch(`http://localhost:8000/api/salons/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });
        setRooms(rooms.filter(r => r.id !== id));
    };

    const deleteMessage = async (id) => {
        if (!window.confirm("Supprimer ce message ?")) return;
        await fetch(`http://localhost:8000/api/messages/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });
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
                        <ul className="divide-y divide-gray-200">
                            {users.map(user => (
                                <li
                                    key={user.id}
                                    className="flex items-center justify-between py-2 px-3 hover:bg-gray-50"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 bg-gray-700 rounded-full"></span>
                                        <span>{user.name}</span>
                                    </div>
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
                        <ul className="divide-y divide-gray-200">
                            {rooms.map(room => (
                                <li
                                    key={room.id}
                                    className="flex items-center justify-between py-2 px-3 hover:bg-gray-50"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 bg-gray-700 rounded-full"></span>
                                        <span>{room.name}</span>
                                    </div>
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
                        <ul className="divide-y divide-gray-200">
                            {messages.map(message => (
                                <li
                                    key={message.id}
                                    className="flex items-center justify-between py-2 px-3 hover:bg-gray-50"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 bg-gray-700 rounded-full"></span>
                                        <span>{message.name}</span>
                                    </div>
                                    <button
                                        onClick={() => deleteMessage(message.id)}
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