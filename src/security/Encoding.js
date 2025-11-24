import forge from "node-forge";

export default function EncodeMessage(text) {
    const aesKey = "a8f4c92e17bd5031";
    const iv = "3d91b7e2fa44608c";

    const cipher = forge.cipher.createCipher('AES-CBC', aesKey);
    cipher.start({ iv });
    cipher.update(forge.util.createBuffer(text, 'utf8'));
    cipher.finish();

    return forge.util.encode64(cipher.output.getBytes());
}