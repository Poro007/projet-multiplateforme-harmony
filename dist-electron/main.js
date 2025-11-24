import { app, BrowserWindow, ipcMain } from "electron";
import require$$4 from "crypto";
import fs from "fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import forge from "node-forge";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.env.APP_ROOT = path.join(__dirname, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
let win;
function createWindow() {
  win = new BrowserWindow({
    //icon par https://www.flaticon.com/free-icons/harmony Harmony icons created by Chanut-is-Industries - Flaticon
    icon: path.join(process.env.VITE_PUBLIC, "harmony.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs")
    }
  });
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  });
  win.webContents.openDevTools();
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
}
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
ipcMain.handle("generate-keys", async () => {
  const { pki: pki2 } = forge;
  const keys = pki2.rsa.generateKeyPair(2048);
  const publicPem = pki2.publicKeyToPem(keys.publicKey);
  const privatePem = pki2.privateKeyToPem(keys.privateKey);
  const privateKeyPath = path.join(app.getPath("userData"), "private_key.pem");
  fs.writeFileSync(privateKeyPath, privatePem, { encoding: "utf8" });
  return publicPem;
});
app.whenReady().then(createWindow);
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
