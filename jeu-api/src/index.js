// Classement « Le mur des clients » — contrat attendu par public/secoue-ton-da/index.html :
//   GET  /scores?sort=points&limit=10 → {rows:[{pid,name,agency,points,hits,skills,saltos,flight,transfos}], totals:{players,hits,saltos,transfos}}
//   POST /scores {id?, name, agency, email?, dur, points, hits, skills, saltos, flight, transfos} → {id, pid}
// Jamais renvoyés : id (secret de la partie), email, dur, adresse IP.
import { DurableObject } from "cloudflare:workers";

const ORIGINES = ["https://sayki.studio", "https://www.sayki.studio"];
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const TRIS = ["points", "hits", "skills", "saltos", "flight", "transfos"];
const DEBUT_CONCOURS = Date.parse("2026-11-30T23:00:00Z");    // 1er décembre 2026, 00:00 à Bruxelles
const FIN_CONCOURS = Date.parse("2026-12-31T23:00:00Z");      // 1er janvier 2027, 00:00 à Bruxelles
const JOUR = 86400000;
// mots refusés au classement (FR / NL / EN) : la ligne est enregistrée mais masquée
const INTERDITS = ["connard", "connasse", "salope", "pute", "putain", "encule", "enculé", "nique", "niquer", "pd", "tapette", "bite", "couille", "merde", "batard", "bâtard", "negre", "nègre", "bougnoule", "youpin", "nazi", "hitler",
  "kut", "klootzak", "hoer", "lul", "kanker", "tering", "flikker", "neuken",
  "fuck", "fucker", "shit", "bitch", "cunt", "asshole", "dick", "nigger", "nigga", "faggot", "whore", "slut", "rape"];

const propre = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
const sansAccent = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const grossier = (s) => { const mots = sansAccent(s).split(/[^a-z0-9]+/); return INTERDITS.some((m) => mots.includes(sansAccent(m))); };
const b64url = (octets) => btoa(String.fromCharCode(...octets)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const alea = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const entier = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);

function entetes(req) {
  const o = req.headers.get("Origin") || "";
  const h = { "Content-Type": "application/json; charset=utf-8", "Vary": "Origin", "X-Content-Type-Options": "nosniff" };
  if (ORIGINES.includes(o) || LOCAL.test(o)) {
    h["Access-Control-Allow-Origin"] = o;
    h["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}
function objet(env) {
  let ns = env.CLASSEMENT;
  try { ns = env.CLASSEMENT.jurisdiction("eu"); } catch (e) {}   // données gardées dans l'Union européenne (indisponible en test local)
  return ns.get(ns.idFromName("mur-des-clients"));
}

export default {
  async fetch(req, env) {
    const h = entetes(req);
    const rep = (corps, status = 200, plus = {}) => new Response(JSON.stringify(corps), { status, headers: { ...h, "Cache-Control": "no-store", ...plus } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    const url = new URL(req.url);
    // deux adresses pour le même service : sayki.studio/api/jeu/… et sayki-jeu.….workers.dev/…
    const chemin = url.pathname.replace(/^\/api\/jeu(?=\/)/, "");
    try {
      if (chemin === "/scores" && req.method === "GET") {
        const tri = TRIS.includes(url.searchParams.get("sort")) ? url.searchParams.get("sort") : "points";
        return rep(await objet(env).liste(tri), 200, { "Cache-Control": "public, max-age=15" });
      }
      if (chemin === "/scores" && req.method === "POST") {
        const o = req.headers.get("Origin") || "";
        if (!ORIGINES.includes(o) && !LOCAL.test(o)) return rep({ error: "origine" }, 403);
        // JSON envoyé en application/json (fetch) ou en text/plain (sendBeacon) : on lit le texte dans les deux cas
        const texte = await req.text();
        if (texte.length > 2048) return rep({ error: "trop long" }, 413);
        let d; try { d = JSON.parse(texte); } catch (e) { return rep({ error: "format" }, 400); }
        if (!d || typeof d !== "object" || Array.isArray(d)) return rep({ error: "format" }, 400);
        const r = await objet(env).envoyer(d, req.headers.get("CF-Connecting-IP") || "?");
        return rep(r.corps, r.status);
      }
      if (chemin === "/admin" && req.method === "POST") {
        // gestion réservée à Ludovic : inactive tant que le secret ADMIN_TOKEN n'est pas défini chez Cloudflare
        const jeton = env.ADMIN_TOKEN || "";
        let d = {}; try { d = JSON.parse((await req.text()).slice(0, 2048)); } catch (e) {}
        const donne = String(d.token || "");
        let ok = jeton.length >= 24 && donne.length === jeton.length, diff = 0;
        for (let i = 0; i < jeton.length; i++) diff |= jeton.charCodeAt(i) ^ (donne.charCodeAt(i) || 0);
        // au plus 10 essais par minute et par adresse, pour décourager la recherche du mot de passe
        if (!(await objet(env).essaiAdmin(req.headers.get("CF-Connecting-IP") || "?"))) return rep({ error: "trop d'essais" }, 429);
        if (!ok || diff !== 0) return rep({ error: "refusé" }, 403);
        return rep(await objet(env).admin(d));
      }
      return rep({ error: "inconnu" }, 404);
    } catch (e) {
      return rep({ error: "erreur" }, 500);
    }
  },
  async scheduled(ctrl, env, ctx) { ctx.waitUntil(objet(env).purger()); },
};

export class Classement extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS scores (
      id TEXT PRIMARY KEY,           -- secret de la partie
      pid TEXT UNIQUE NOT NULL,      -- identifiant public
      name TEXT NOT NULL,
      agency TEXT NOT NULL,
      email TEXT,                    -- privé, jamais renvoyé
      points INTEGER NOT NULL DEFAULT 0,
      hits INTEGER NOT NULL DEFAULT 0,
      skills INTEGER NOT NULL DEFAULT 0,
      saltos INTEGER NOT NULL DEFAULT 0,
      flight REAL NOT NULL DEFAULT 0,
      transfos INTEGER NOT NULL DEFAULT 0,
      dur INTEGER NOT NULL DEFAULT 0,
      dur0 INTEGER NOT NULL DEFAULT 0,   -- durée annoncée à la création (pour vérifier la progression)
      ip_hash TEXT,
      updates INTEGER NOT NULL DEFAULT 0,
      hidden INTEGER NOT NULL DEFAULT 0,     -- masqué du classement
      excluded INTEGER NOT NULL DEFAULT 0,   -- exclu du prix
      winner INTEGER NOT NULL DEFAULT 0,     -- gagnant désigné
      winner_at INTEGER,
      created_at INTEGER NOT NULL,   -- epoch ms
      updated_at INTEGER NOT NULL,
      last_post INTEGER NOT NULL DEFAULT 0)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS idx_scores_points ON scores (hidden, points DESC, skills DESC, saltos DESC)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS limites (cle TEXT PRIMARY KEY, n INTEGER NOT NULL, minute INTEGER NOT NULL)`);
    ctx.blockConcurrencyWhile(async () => {
      this.sel = await ctx.storage.get("sel-ip");
      if (!this.sel) { this.sel = alea(24); await ctx.storage.put("sel-ip", this.sel); }
      // remise à zéro du classement, une seule fois, au lancement public (4 déc. 2026) : les scores de test sont supprimés.
      // Pour refaire une remise à zéro un jour, changer cette étiquette ; sinon ce bloc ne fait plus rien.
      const RAZ = "2026-12-04-lancement";
      if ((await ctx.storage.get("raz")) !== RAZ) { this.sql.exec("DELETE FROM scores"); this.sql.exec("DELETE FROM limites"); await ctx.storage.put("raz", RAZ); }
    });
  }
  async hashIp(ip) {
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(this.sel + "|" + ip));
    return b64url(new Uint8Array(h).slice(0, 12));
  }
  // au plus 30 envois par minute et par adresse
  limite(ipHash, max) {
    const minute = Math.floor(Date.now() / 60000);
    const l = this.sql.exec("SELECT n, minute FROM limites WHERE cle = ?", ipHash).toArray()[0];
    const n = l && l.minute === minute ? l.n + 1 : 1;
    this.sql.exec("INSERT INTO limites (cle, n, minute) VALUES (?, ?, ?) ON CONFLICT(cle) DO UPDATE SET n = excluded.n, minute = excluded.minute", ipHash, n, minute);
    if (Math.random() < 0.02) this.sql.exec("DELETE FROM limites WHERE minute < ?", minute - 2);
    return n <= max;
  }

  async essaiAdmin(ip) { return this.limite("admin:" + (await this.hashIp(ip)), 10); }

  liste(tri) {
    const col = TRIS.includes(tri) ? tri : "points";
    const rows = this.sql.exec(`SELECT pid, name, agency, points, hits, skills, saltos, flight, transfos FROM scores WHERE hidden = 0
      ORDER BY ${col} DESC, points DESC, skills DESC, saltos DESC, created_at ASC LIMIT 10`).toArray();
    const t = this.sql.exec("SELECT COUNT(*) AS players, COALESCE(SUM(hits),0) AS hits, COALESCE(SUM(saltos),0) AS saltos, COALESCE(SUM(transfos),0) AS transfos FROM scores WHERE hidden = 0").one();
    return { rows, totals: { players: t.players, hits: t.hits, saltos: t.saltos, transfos: t.transfos } };
  }

  async envoyer(d, ip) {
    const ipHash = await this.hashIp(ip), maintenant = Date.now();
    if (!this.limite(ipHash, 30)) return { status: 429, corps: { error: "trop de requêtes" } };
    // --- validation ---
    const name = propre(d.name, 20), agency = propre(d.agency, 32);
    if (name.length < 1 || agency.length < 1) return { status: 400, corps: { error: "nom ou agence" } };
    let email = null;
    if (d.email !== undefined && d.email !== null && String(d.email).trim() !== "") {
      email = String(d.email).trim().toLowerCase();
      if (email.length > 80 || !/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/.test(email)) return { status: 400, corps: { error: "e-mail" } };
    }
    const dur = entier(d.dur), points = entier(d.points), hits = entier(d.hits), skills = entier(d.skills), saltos = entier(d.saltos), transfos = entier(d.transfos);
    const flight = typeof d.flight === "number" && Number.isFinite(d.flight) && d.flight >= 0 ? Math.round(d.flight * 10) / 10 : null;
    if ([dur, points, hits, skills, saltos, transfos, flight].includes(null) || skills > 14) return { status: 400, corps: { error: "nombres" } };
    // --- vraisemblance (le score sert à attribuer un prix) ---
    if (dur > 14400 || points > 1000 * skills + (skills === 14 ? 50000 : 0) + 120 * dur + 5000
      || hits > 12 * dur + 50 || saltos > dur || flight > 15 || transfos > dur / 25 + 1) return { status: 400, corps: { error: "score invraisemblable" } };
    const masque = grossier(name) || grossier(agency) ? 1 : 0;

    if (d.id === undefined || d.id === null || d.id === "") {
      // --- premier envoi : nouvelle partie ---
      const id = alea(32), pid = alea(8);
      this.sql.exec(`INSERT INTO scores (id, pid, name, agency, email, points, hits, skills, saltos, flight, transfos, dur, dur0, ip_hash, updates, hidden, created_at, updated_at, last_post)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`, id, pid, name, agency, email, points, hits, skills, saltos, flight, transfos, dur, dur, ipHash, masque, maintenant, maintenant, maintenant);
      return { status: 200, corps: { id, pid } };
    }
    // --- mise à jour de la même partie ---
    const p = this.sql.exec("SELECT * FROM scores WHERE id = ?", String(d.id).slice(0, 80)).toArray()[0];
    if (!p) return { status: 404, corps: { error: "partie inconnue" } };
    const rep = { status: 200, corps: { id: p.id, pid: p.pid } };
    if (maintenant - p.last_post < 5000) return rep;                                    // au plus une mise à jour toutes les 5 s
    this.sql.exec("UPDATE scores SET last_post = ? WHERE id = ?", maintenant, p.id);
    // rien ne peut diminuer, et on ne peut pas avoir joué plus longtemps que le temps réellement écoulé (tolérance 30 s)
    if (points < p.points || dur < p.dur || hits < p.hits || skills < p.skills || saltos < p.saltos || transfos < p.transfos) return rep;
    if (dur - p.dur0 > (maintenant - p.created_at) / 1000 + 30) return rep;
    this.sql.exec(`UPDATE scores SET name = ?, agency = ?, email = COALESCE(?, email), points = ?, hits = ?, skills = ?, saltos = ?, flight = MAX(flight, ?), transfos = ?, dur = ?,
      hidden = MAX(hidden, ?), updates = updates + 1, updated_at = ? WHERE id = ?`, name, agency, email, points, hits, skills, saltos, flight, transfos, dur, masque, maintenant, p.id);
    return rep;
  }

  // Durées de conservation (politique de confidentialité) :
  //  - e-mails des non-gagnants : effacés 30 jours après la désignation du gagnant (au plus tard 90 jours après la fin du concours) ;
  //  - lignes du classement : supprimées 12 mois après la fin du concours ;
  //  - gagnant : gardé jusqu'à la réalisation du prix puis 1 an (au plus tard 24 mois après la fin du concours).
  purger(maintenant = Date.now()) {
    const g = this.sql.exec("SELECT MAX(winner_at) AS t FROM scores WHERE winner = 1").one().t;
    let emails = 0, lignes = 0;
    if ((g && maintenant > g + 30 * JOUR) || maintenant > FIN_CONCOURS + 90 * JOUR)
      emails = this.sql.exec("UPDATE scores SET email = NULL WHERE winner = 0 AND email IS NOT NULL").rowsWritten;
    if (maintenant > FIN_CONCOURS + 365 * JOUR) lignes += this.sql.exec("DELETE FROM scores WHERE winner = 0").rowsWritten;
    if (maintenant > FIN_CONCOURS + 730 * JOUR) lignes += this.sql.exec("DELETE FROM scores").rowsWritten;
    return { emails, lignes };
  }

  admin(d) {
    const pid = String(d.pid || "");
    switch (d.action) {
      case "liste": return { debut: DEBUT_CONCOURS, fin: FIN_CONCOURS, rows: this.sql.exec("SELECT pid, name, agency, email, points, skills, saltos, hits, dur, updates, hidden, excluded, winner, ip_hash, created_at, updated_at FROM scores ORDER BY points DESC, skills DESC, saltos DESC LIMIT 200").toArray() };
      case "masquer": return { n: this.sql.exec("UPDATE scores SET hidden = 1 WHERE pid = ?", pid).rowsWritten };
      case "afficher": return { n: this.sql.exec("UPDATE scores SET hidden = 0 WHERE pid = ?", pid).rowsWritten };
      case "exclure": return { n: this.sql.exec("UPDATE scores SET excluded = 1 WHERE pid = ?", pid).rowsWritten };
      case "reintegrer": return { n: this.sql.exec("UPDATE scores SET excluded = 0 WHERE pid = ?", pid).rowsWritten };
      case "pas-gagnant": return { n: this.sql.exec("UPDATE scores SET winner = 0, winner_at = NULL WHERE pid = ?", pid).rowsWritten };
      case "gagnant": return { n: this.sql.exec("UPDATE scores SET winner = 1, winner_at = ? WHERE pid = ?", Date.now(), pid).rowsWritten };
      case "supprimer": return { n: this.sql.exec("DELETE FROM scores WHERE pid = ?", pid).rowsWritten };
      case "purger": return this.purger(typeof d.date === "number" ? d.date : Date.now());
      default: return { error: "action inconnue" };
    }
  }
}
