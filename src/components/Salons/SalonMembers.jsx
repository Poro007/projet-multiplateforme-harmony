import React from "react";

export default function SalonMembers({ salonMembers, t }) {
    return (
        <div style={{
            padding: "0.5rem 1rem",
            borderBottom: "1px solid #eee",
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
        }}>
            <strong>{t("membres")}</strong>
            {salonMembers.map(m => (
                <span
                    key={m.id}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        padding: "0.15rem 0.6rem",
                        borderRadius: "12px",
                        boxShadow: "0 1px 2px #0001",
                    }}
                >
          <span
              style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  backgroundColor: m.online ? "green" : "gray",
                  display: "inline-block",
              }}
          />
          <span>{m.name}</span>
        </span>
            ))}
        </div>
    );
}