import forge from "node-forge";

const { pki } = forge;

export const keys = pki.rsa.generateKeyPair(2048);
