// PM2-Konfiguration für den Produktivbetrieb.
// Start (einmalig):   pm2 start ecosystem.config.js
// Neustart/Update:    pm2 restart ecosystem.config.js   (macht auch deploy.sh)
// Beim Booten laden:  pm2 startup   &&   pm2 save
//
// WICHTIG: nur EINE Instanz im fork-Modus. Die App nutzt SQLite (better-sqlite3)
// mit einem prozess-internen DB-Singleton — mehrere Instanzen / cluster-Modus
// würden zu Sperr-/Schreibkonflikten führen.
const fs = require("node:fs");

const NEXT_BIN = "./node_modules/next/dist/bin/next";

// Nur auf localhost lauschen: Von außen ist die App ausschließlich über den
// Reverse-Proxy (HTTPS) erreichbar. Ohne -H lauscht Next auf allen
// Interfaces — dann ginge Port 8059 direkt, unverschlüsselt und mit
// fälschbarem X-Real-IP (Rate-Limit umgehbar). Abweichend per BIND_HOST.
const NEXT_ARGS = `start -p 8059 -H ${process.env.BIND_HOST || "127.0.0.1"}`;

// Bei mehreren Node-Versionen am Server die Laufzeit-Version festnageln
// (Next.js braucht >= 20.9). Per Env NODE_BIN, sonst derselbe Default wie in
// deploy.sh, falls vorhanden.
const DEFAULT_NODE = "/usr/local/node22/bin/node";
const nodeBin = process.env.NODE_BIN || (fs.existsSync(DEFAULT_NODE) ? DEFAULT_NODE : null);

module.exports = {
  apps: [
    {
      name: "bandmate",
      cwd: __dirname,
      // Mit festgenageltem Node (siehe nodeBin oben) startet PM2 das Node-Binary
      // selbst (interpreter "none") und reicht Next als Argument durch. Über
      // `interpreter: <pfad>` hat PM2 den Pfad beim v2.4.0-Deploy ignoriert und
      // still das Node 18 des Daemons genommen → Next startete nicht, Apache 503.
      // Ohne nodeBin: Next-Binary direkt, mit dem Node des PM2-Daemons.
      script: nodeBin || NEXT_BIN,
      args: nodeBin ? `${NEXT_BIN} ${NEXT_ARGS}` : NEXT_ARGS,
      interpreter: nodeBin ? "none" : undefined,
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "512M",
      // Env-Variablen (SESSION_SECRET, DATA_DIR, SMTP_*, APP_URL) kommen aus der
      // .env-Datei im Projektverzeichnis — die liest Next selbst ein. So bleiben
      // Secrets aus dieser (eingecheckten) Datei heraus.
      env: {
        NODE_ENV: "production",
        PORT: "8059",
        // Ohne TZ nutzt toLocaleString() die Zeitzone des Servers — auf einem
        // UTC-VPS wären alle Zeitstempel (Kommentare, Termine) 1–2 h falsch.
        TZ: process.env.TZ || "Europe/Vienna",
      },
    },
  ],
};
