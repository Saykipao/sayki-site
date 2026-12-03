// Classement du concours « Secouer le DA ».
// Le chrono est mesuré côté serveur : /depart au premier coup, /fini à la 14e compétence.
// L'inscription (prénom, nom, agence, e-mail) n'est acceptée qu'avec le certificat rendu par /fini.
import { DurableObject } from "cloudflare:workers";

const FIN = Date.parse("2026-12-31T22:59:59Z");            // 31 décembre 2026, 23 h 59 min 59 s à Bruxelles
const ORIGINES = ["https://sayki.studio", "https://www.sayki.studio"];
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const MIN_MS = 45000;                                      // la compétence secrète demande déjà 20 s d'attente
const MAX_MS = 6 * 3600 * 1000;
const CERTIF_MS = 2 * 3600 * 1000;                         // temps laissé pour remplir le formulaire

const propre = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

function entetes(req) {
  const o = req.headers.get("Origin") || "";
  const h = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Vary": "Origin" };
  if (ORIGINES.includes(o) || LOCAL.test(o)) {
    h["Access-Control-Allow-Origin"] = o;
    h["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}

export default {
  async fetch(req, env) {
    const h = entetes(req);
    const rep = (corps, status = 200) => new Response(JSON.stringify(corps), { status, headers: h });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    const url = new URL(req.url);
    let ns = env.CLASSEMENT;
    try { ns = env.CLASSEMENT.jurisdiction("eu"); } catch (e) {}   // données gardées dans l'Union européenne (indisponible en test local)
    const jeu = ns.get(ns.idFromName("concours-2026"));
    const ip = req.headers.get("CF-Connecting-IP") || "?";
    try {
      if (req.method === "GET" && url.pathname === "/classement") return rep(await jeu.top());
      if (req.method === "POST") {
        const o = req.headers.get("Origin") || "";
        if (!ORIGINES.includes(o) && !LOCAL.test(o)) return rep({ ok: false, code: "origine" }, 403);
        let d = {};
        try { d = JSON.parse((await req.text()).slice(0, 4000) || "{}"); } catch (e) { return rep({ ok: false, code: "format" }, 400); }
        if (url.pathname === "/depart") return rep(await jeu.depart(ip));
        if (url.pathname === "/fini") { const r = await jeu.fini(d, ip); return rep(r, r.ok ? 200 : 400); }
        if (url.pathname === "/inscription") { const r = await jeu.inscrire(d, ip); return rep(r, r.ok ? 200 : 400); }
      }
      return rep({ ok: false, code: "inconnu" }, 404);
    } catch (e) {
      return rep({ ok: false, code: "erreur" }, 500);
    }
  },
};

export class Classement extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS inscriptions (
      email TEXT PRIMARY KEY, prenom TEXT NOT NULL, nom TEXT NOT NULL, agence TEXT NOT NULL,
      temps_ms INTEGER NOT NULL, essais INTEGER NOT NULL DEFAULT 1, cree TEXT NOT NULL, maj TEXT NOT NULL)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS par_temps ON inscriptions (temps_ms, maj)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS limites (cle TEXT PRIMARY KEY, n INTEGER NOT NULL, heure INTEGER NOT NULL)`);
    ctx.blockConcurrencyWhile(async () => {
      let brut = await ctx.storage.get("cle-signature");
      if (!brut) { brut = hex(crypto.getRandomValues(new Uint8Array(32))); await ctx.storage.put("cle-signature", brut); }
      this.cle = await crypto.subtle.importKey("raw", new TextEncoder().encode(brut), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    });
  }
  async signer(texte) { return hex(await crypto.subtle.sign("HMAC", this.cle, new TextEncoder().encode(texte))); }
  // au plus `max` appels par heure et par adresse
  limite(genre, ip, max) {
    const heure = Math.floor(Date.now() / 3600000), cle = genre + ":" + ip;
    const l = this.sql.exec("SELECT n, heure FROM limites WHERE cle = ?", cle).toArray()[0];
    const n = l && l.heure === heure ? l.n + 1 : 1;
    this.sql.exec("INSERT INTO limites (cle, n, heure) VALUES (?, ?, ?) ON CONFLICT(cle) DO UPDATE SET n = excluded.n, heure = excluded.heure", cle, n, heure);
    if (Math.random() < 0.02) this.sql.exec("DELETE FROM limites WHERE heure < ?", heure - 1);
    return n <= max;
  }
  etat() { return { fin: new Date(FIN).toISOString(), ouvert: Date.now() <= FIN }; }

  top() {
    const top = this.sql.exec("SELECT prenom, agence, temps_ms FROM inscriptions ORDER BY temps_ms ASC, maj ASC LIMIT 10").toArray();
    const total = this.sql.exec("SELECT COUNT(*) AS n FROM inscriptions").one().n;
    return { ok: true, ...this.etat(), total, top: top.map((r, i) => ({ rang: i + 1, prenom: r.prenom, agence: r.agence, temps_ms: r.temps_ms })) };
  }

  async depart(ip) {
    if (!this.limite("depart", ip, 200)) return { ok: false, code: "trop" };
    const t = Date.now();
    return { ok: true, ...this.etat(), jeton: "d." + t + "." + (await this.signer("d." + t)) };
  }

  async fini(d, ip) {
    if (!this.limite("fini", ip, 60)) return { ok: false, code: "trop" };
    const m = /^d\.(\d{13})\.([0-9a-f]{64})$/.exec(String(d.jeton || ""));
    if (!m || (await this.signer("d." + m[1])) !== m[2]) return { ok: false, code: "jeton" };
    const maintenant = Date.now(), ecoule = maintenant - Number(m[1]), temps = Math.round(Number(d.temps_ms));
    if (!Number.isFinite(temps) || temps < MIN_MS || temps > MAX_MS) return { ok: false, code: "temps" };
    // on ne peut pas annoncer moins que le temps mesuré ici entre /depart et /fini
    if (temps < ecoule - 8000) return { ok: false, code: "temps" };
    const c = "c." + temps + "." + maintenant;
    return { ok: true, ...this.etat(), temps_ms: temps, certificat: c + "." + (await this.signer(c)) };
  }

  async inscrire(d, ip) {
    if (Date.now() > FIN) return { ok: false, code: "ferme" };
    if (!this.limite("inscription", ip, 20)) return { ok: false, code: "trop" };
    const m = /^c\.(\d{4,8})\.(\d{13})\.([0-9a-f]{64})$/.exec(String(d.certificat || ""));
    if (!m || (await this.signer("c." + m[1] + "." + m[2])) !== m[3]) return { ok: false, code: "certificat" };
    if (Date.now() - Number(m[2]) > CERTIF_MS || Number(m[2]) > FIN) return { ok: false, code: "certificat" };
    const temps = Number(m[1]);
    const prenom = propre(d.prenom, 40), nom = propre(d.nom, 60), agence = propre(d.agence, 80), email = propre(d.email, 120).toLowerCase();
    if (prenom.length < 1 || nom.length < 1 || agence.length < 2) return { ok: false, code: "champs" };
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) return { ok: false, code: "email" };
    if (d.reglement !== true) return { ok: false, code: "reglement" };
    const iso = new Date().toISOString();
    const avant = this.sql.exec("SELECT temps_ms FROM inscriptions WHERE email = ?", email).toArray()[0];
    if (!avant) this.sql.exec("INSERT INTO inscriptions (email, prenom, nom, agence, temps_ms, essais, cree, maj) VALUES (?, ?, ?, ?, ?, 1, ?, ?)", email, prenom, nom, agence, temps, iso, iso);
    else if (temps < avant.temps_ms) this.sql.exec("UPDATE inscriptions SET prenom = ?, nom = ?, agence = ?, temps_ms = ?, essais = essais + 1, maj = ? WHERE email = ?", prenom, nom, agence, temps, iso, email);
    else this.sql.exec("UPDATE inscriptions SET essais = essais + 1 WHERE email = ?", email);
    const meilleur = avant ? Math.min(avant.temps_ms, temps) : temps;
    const rang = this.sql.exec("SELECT COUNT(*) AS n FROM inscriptions WHERE temps_ms < ?", meilleur).one().n + 1;
    return { ok: true, rang, temps_ms: temps, meilleur_ms: meilleur, ameliore: !avant || temps < avant.temps_ms, ...this.top() };
  }
}
