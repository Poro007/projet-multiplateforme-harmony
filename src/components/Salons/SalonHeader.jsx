import React from "react";

export default function SalonHeader({ salonActif, currentUser, users, userId, t }) {
    return (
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
            <span>
        <strong>{currentUser?.name}</strong>
        <span
            style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: users.find(u => u.id === userId)?.online ? "green" : "gray",
                display: "inline-block",
                marginLeft: "0.5rem",
            }}
        />
      </span>
        </header>
    );
}