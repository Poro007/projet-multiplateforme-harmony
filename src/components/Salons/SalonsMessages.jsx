import React, { useRef } from "react";
import forge from "node-forge";

/**
 * Retourne une couleur hexadécimale basée sur une chaîne de caractères donnée.
 * @param str - chaîne d'entrée
 * @returns {string}
 */
// Exemple de fonction utilitaire pour la couleur d'avatar
function getColorFromString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF)
        .toString(16)
        .toUpperCase();
    return "#" + "00000".substring(0, 6 - c.length) + c;
}

export default function SalonsMessages({
                                           messages = [],
                                           salonMembers = [],
                                       }) {
    const messagesEndRef = useRef(null);

    const aesKey = "a8f4c92e17bd5031";
    const iv     = "3d91b7e2fa44608c";

    const isBase64 = (str) => {
        try {
            return btoa(atob(str)) === str;
        } catch (e) {
            return false;
        }
    };

    return (
        <>
            <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
                {(messages || []).map(m => {
                    //const sender = salonMembers.find(u => u.id === m.userId);
                    const sender =
                        (salonMembers.find((u) => String(u.id) === String(m.userId))) ??
                        `#${m.userId}`;

                    let displayed = m.content;

                    if (isBase64(m.content)) {
                        try {
                            const encryptedBytes = forge.util.decode64(m.content);
                            const decipher = forge.cipher.createDecipher("AES-CBC", aesKey);
                            decipher.start({ iv });
                            decipher.update(forge.util.createBuffer(encryptedBytes));
                            const success = decipher.finish();
                            if (success) {
                                displayed = decipher.output.toString("utf8");
                            }
                        } catch (e) {
                            console.warn("Impossible de déchiffrer :", e);
                        }
                    }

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
                                    backgroundColor: getColorFromString(sender?.name || ""),
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: "bold",
                                    marginRight: "0.75rem",
                                    flexShrink: 0,
                                }}
                            >
                                {sender?.name?.[0]?.toUpperCase() || "?"}
                            </div>
                            <div>
                                <div
                                    style={{
                                        display: "flex",
                                        gap: "0.5rem",
                                        alignItems: "center",
                                    }}
                                >
                                    <strong>{sender?.name || "?"}</strong>
                                    <span style={{ fontSize: "0.75rem", color: "gray" }}>
                                        {m.date}
                                    </span>
                                </div>
                                <div>{displayed}</div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>
        </>
    );
}