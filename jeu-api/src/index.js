// Classement « Le mur des clients » — contrat attendu par public/secoue-ton-da/index.html :
//   GET  /scores?sort=points&limit=10 → {rows:[{pid,name,agency,points,hits,skills,saltos,flight,transfos}], totals:{players,hits,saltos,transfos}}
//   POST /scores {id?, name, agency, email?, dur, points, hits, skills, saltos, flight, transfos} → {id, pid}
// Jamais renvoyés : id (secret de la partie), email, dur, adresse IP.
//
// Version 2 (pseudo + chrono de 90 s), routes /v2/… ; ?b=test pour la base de test séparée :
//   GET  /v2/classement → {rows:[{pid, pseudo, agency, points, valide}], totals:{players}}
//   POST /v2/joueur  {pseudo, token?}            → {token, pid, pseudo, valide, agency, best}  (409 {error:"pris"} / 400 {error:"pseudo"|"grossier"})
//   POST /v2/moi     {token}                      → {pid, pseudo, valide, prenom, agency, best, rang}
//   POST /v2/partie  {token}                      → {partie}   (top départ du chrono, l'heure du serveur fait foi)
//   POST /v2/score   {token, partie, points, hits, skills, saltos, boules?, fin?} → {best, record}
//   POST /v2/valider {token, prenom, email, agency?} → {valide:true}  (409 {error:"email-pris"})
//   POST /v2/code    {email}                       → {ok:true}   (toujours la même réponse : on ne dit pas si l'e-mail existe)
//   POST /v2/recuperer {email, code, token?}       → {token, ...profil}  (400 {error:"code"|"code-expire"}) ; le joueur de cet appareil
//        (non validé) est fusionné : seul le meilleur score est gardé
// Jamais renvoyés : token (secret de l'appareil), e-mail, prénom des autres joueurs, adresse IP.
import { DurableObject } from "cloudflare:workers";

const ORIGINES = ["https://sayki.studio", "https://www.sayki.studio"];
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const TRIS = ["points", "hits", "skills", "saltos", "flight", "transfos"];
const DEBUT_CONCOURS = Date.parse("2026-11-30T23:00:00Z");    // 1er décembre 2026, 00:00 à Bruxelles
const FIN_CONCOURS = Date.parse("2026-12-31T23:00:00Z");      // 1er janvier 2027, 00:00 à Bruxelles
const JOUR = 86400000;
const CHRONO = 90;                 // durée d'une partie notée, en secondes
const GRACE = 25;                  // délai accordé au dernier envoi après la fin du chrono (réseau lent)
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
// pseudo comparé sans majuscules, accents, espaces ni chiffres déguisés (Ludo = LUDO = Lud0 = l.u.d.o)
const normePseudo = (s) => sansAccent(s).replace(/[0134578@$]/g, (c) => ({ "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s" })[c]).replace(/[^a-z0-9]/g, "");
const PSEUDO_OK = /^[\p{L}\p{N} ._'-]{3,20}$/u;
const EXPEDITEUR = { email: "jeu@sayki.studio", name: "Secoue ton DA · Sayki" };
const CODE_MIN = 5;                // durée de validité d'un code de récupération, en minutes
// e-mail du code : même univers que le jeu (noir et blanc, trait d'encre, ombre franche), lisible partout
const echap = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function courriel(nom, pseudo, code) {
  return `<!doctype html><html lang="fr"><body style="margin:0;padding:24px 12px;background:#f3f1ec;font-family:Arial,Helvetica,sans-serif;color:#131917">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#ffffff;border:3px solid #131917;box-shadow:6px 6px 0 #131917">
<tr><td style="padding:26px 26px 8px;font-size:12px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#55524c">Secoue ton DA · Sayki</td></tr>
<tr><td style="padding:0 26px;font-size:16px;line-height:1.5">Salut ${echap(nom)},<br>voici ton code pour retrouver ton pseudo <b>« ${echap(pseudo)} »</b>&nbsp;:</td></tr>
<tr><td style="padding:18px 26px"><div style="display:inline-block;padding:12px 18px 10px;background:#0aef8d;border:3px solid #131917;font-size:34px;font-weight:bold;letter-spacing:.12em;font-family:'Courier New',monospace">${echap(code)}</div></td></tr>
<tr><td style="padding:0 26px 24px;font-size:14px;line-height:1.5;color:#3a3833">Il marche pendant ${CODE_MIN} minutes, une seule fois.<br>Si tu n'as rien demandé, ignore ce message&nbsp;: ton pseudo ne bouge pas.<br><br>Ludovic<br><a href="https://sayki.studio/secoue-ton-da/" style="color:#131917">sayki.studio/secoue-ton-da</a></td></tr>
</table></td></tr></table></body></html>`;
}
async function sha(t) { return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))); }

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
function objet(env, base) {
  let ns = env.CLASSEMENT;
  try { ns = env.CLASSEMENT.jurisdiction("eu"); } catch (e) {}   // données gardées dans l'Union européenne (indisponible en test local)
  // base de test : même service, données complètement séparées (page sayki.studio/secoue-ton-da/test.html)
  return ns.get(ns.idFromName(base === "test" ? "mur-des-clients-test" : "mur-des-clients"));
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
      if (chemin.startsWith("/v2/")) {
        const base = url.searchParams.get("b") === "test" ? "test" : "prod";
        if (chemin === "/v2/classement" && req.method === "GET")
          return rep(await objet(env, base).classement(), 200, { "Cache-Control": "public, max-age=10" });
        if (req.method !== "POST") return rep({ error: "méthode" }, 405);
        const o = req.headers.get("Origin") || "";
        if (!ORIGINES.includes(o) && !LOCAL.test(o)) return rep({ error: "origine" }, 403);
        const texte = await req.text();
        if (texte.length > 2048) return rep({ error: "trop long" }, 413);
        let d; try { d = JSON.parse(texte); } catch (e) { return rep({ error: "format" }, 400); }
        if (!d || typeof d !== "object" || Array.isArray(d)) return rep({ error: "format" }, 400);
        const action = chemin.slice(4);
        if (!["joueur", "moi", "partie", "score", "valider", "code", "recuperer"].includes(action)) return rep({ error: "inconnu" }, 404);
        const r = await objet(env, base).v2(action, d, req.headers.get("CF-Connecting-IP") || "?");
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
        return rep(await objet(env, d.base === "test" ? "test" : "prod").admin(d));
      }
      return rep({ error: "inconnu" }, 404);
    } catch (e) {
      return rep({ error: "erreur" }, 500);
    }
  },
  async scheduled(ctrl, env, ctx) { ctx.waitUntil(objet(env).purger()); ctx.waitUntil(objet(env, "test").purger()); },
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
    // --- version 2 : un joueur (pseudo) a plusieurs parties de 90 s ; le classement garde sa meilleure ---
    this.sql.exec(`CREATE TABLE IF NOT EXISTS joueurs (
      pid TEXT PRIMARY KEY,           -- identifiant public
      pseudo TEXT NOT NULL,
      pnorm TEXT UNIQUE NOT NULL,     -- pseudo normalisé (unicité)
      prenom TEXT,                    -- privé, rempli à la validation
      agency TEXT,                    -- facultatif, affiché
      email TEXT,                     -- privé, rempli à la validation ; jamais renvoyé
      best INTEGER NOT NULL DEFAULT 0,
      best_hits INTEGER NOT NULL DEFAULT 0, best_skills INTEGER NOT NULL DEFAULT 0, best_saltos INTEGER NOT NULL DEFAULT 0,
      best_at INTEGER, parties INTEGER NOT NULL DEFAULT 0,
      ip_hash TEXT, hidden INTEGER NOT NULL DEFAULT 0, excluded INTEGER NOT NULL DEFAULT 0,
      winner INTEGER NOT NULL DEFAULT 0, winner_at INTEGER, valide_at INTEGER,
      created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`);
    this.sql.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_joueurs_email ON joueurs (email) WHERE email IS NOT NULL`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS idx_joueurs_best ON joueurs (hidden, best DESC, best_at ASC)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sessions (th TEXT PRIMARY KEY, pid TEXT NOT NULL, created_at INTEGER NOT NULL, used_at INTEGER NOT NULL)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS parties (
      id TEXT PRIMARY KEY, pid TEXT NOT NULL, started_at INTEGER NOT NULL,
      points INTEGER NOT NULL DEFAULT 0, hits INTEGER NOT NULL DEFAULT 0, skills INTEGER NOT NULL DEFAULT 0, saltos INTEGER NOT NULL DEFAULT 0,
      last_post INTEGER NOT NULL DEFAULT 0, fin INTEGER NOT NULL DEFAULT 0)`);
    // codes de récupération : un seul en cours par joueur, gardé haché, 5 minutes, usage unique, 5 essais
    this.sql.exec(`CREATE TABLE IF NOT EXISTS codes (pid TEXT PRIMARY KEY, ch TEXT NOT NULL, exp INTEGER NOT NULL, essais INTEGER NOT NULL DEFAULT 0)`);
    ctx.blockConcurrencyWhile(async () => {
      this.sel = await ctx.storage.get("sel-ip");
      if (!this.sel) { this.sel = alea(24); await ctx.storage.put("sel-ip", this.sel); }
      // remise à zéro du classement, une seule fois, au lancement public (4 déc. 2026) : les scores de test sont supprimés.
      // Pour refaire une remise à zéro un jour, changer cette étiquette ; sinon ce bloc ne fait plus rien.
      const RAZ = "2026-12-04-lancement";
      if ((await ctx.storage.get("raz")) !== RAZ) { this.sql.exec("DELETE FROM scores"); this.sql.exec("DELETE FROM limites"); await ctx.storage.put("raz", RAZ); }
      // passage au classement v2 (6 déc. 2026), une seule fois : les joueurs inscrits avec un e-mail dans l'ancien classement
      // deviennent des joueurs validés, avec leur score, leur prénom comme pseudo (ils le retrouvent sur leur appareil par code e-mail)
      const MIG = "2026-12-06-v2";
      if ((await ctx.storage.get("migration-v2")) !== MIG) {
        const vus = new Set(), maintenant = Date.now();
        for (const r of this.sql.exec("SELECT * FROM scores WHERE email IS NOT NULL ORDER BY points DESC, updated_at ASC").toArray()) {
          const email = String(r.email).trim().toLowerCase();
          if (vus.has(email) || this.sql.exec("SELECT 1 FROM joueurs WHERE email = ?", email).toArray().length) continue;
          vus.add(email);
          let base = propre(r.name, 20).replace(/[^\p{L}\p{N} ._'-]/gu, "").trim(); if (base.length < 3) base = (base + " DA").trim().slice(0, 20);
          let pseudo = base, k = 2;
          while (!PSEUDO_OK.test(pseudo) || this.sql.exec("SELECT 1 FROM joueurs WHERE pnorm = ?", normePseudo(pseudo)).toArray().length) pseudo = (base.slice(0, 16) + " " + k++).trim();
          this.sql.exec(`INSERT INTO joueurs (pid, pseudo, pnorm, prenom, agency, email, best, best_hits, best_skills, best_saltos, best_at, parties, ip_hash, hidden, excluded, winner, winner_at, valide_at, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)`, alea(8), pseudo, normePseudo(pseudo), propre(r.name, 30), r.agency || null, email,
            r.points, r.hits, r.skills, r.saltos, r.updated_at, r.ip_hash, r.hidden, r.excluded, r.winner, r.winner_at, r.created_at, r.created_at, maintenant);
        }
        await ctx.storage.put("migration-v2", MIG);
      }
    });
  }
  async hashIp(ip) {
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(this.sel + "|" + ip));
    return b64url(new Uint8Array(h).slice(0, 12));
  }
  // au plus 30 envois par minute et par adresse
  limite(ipHash, max, fenetre = 60000) {
    const minute = Math.floor(Date.now() / fenetre);
    const l = this.sql.exec("SELECT n, minute FROM limites WHERE cle = ?", ipHash).toArray()[0];
    const n = l && l.minute === minute ? l.n + 1 : 1;
    this.sql.exec("INSERT INTO limites (cle, n, minute) VALUES (?, ?, ?) ON CONFLICT(cle) DO UPDATE SET n = excluded.n, minute = excluded.minute", ipHash, n, minute);
    if (Math.random() < 0.02 && fenetre === 60000) this.sql.exec("DELETE FROM limites WHERE minute < ? AND cle NOT LIKE 'h:%'", minute - 2);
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

  // ================= version 2 =================
  classement() {
    const rows = this.sql.exec(`SELECT pid, pseudo, agency, best AS points, (email IS NOT NULL) AS valide FROM joueurs
      WHERE hidden = 0 AND best > 0 ORDER BY best DESC, best_at ASC LIMIT 10`).toArray().map((r) => ({ ...r, valide: !!r.valide, agency: r.agency || "" }));
    const t = this.sql.exec("SELECT COUNT(*) AS players FROM joueurs WHERE hidden = 0 AND best > 0").one();
    return { rows, totals: { players: t.players } };
  }
  async session(token) {
    const t = String(token || "");
    if (t.length < 20 || t.length > 80) return null;
    const s = this.sql.exec("SELECT pid FROM sessions WHERE th = ?", await sha(t)).toArray()[0];
    if (!s) return null;
    return this.sql.exec("SELECT * FROM joueurs WHERE pid = ?", s.pid).toArray()[0] || null;
  }
  profil(j) {
    const rang = j.best > 0 && !j.hidden ? 1 + this.sql.exec("SELECT COUNT(*) AS n FROM joueurs WHERE hidden = 0 AND (best > ? OR (best = ? AND best_at < ?))", j.best, j.best, j.best_at || 0).one().n : 0;
    return { pid: j.pid, pseudo: j.pseudo, valide: !!j.email, prenom: j.prenom || "", agency: j.agency || "", best: j.best, rang };
  }
  async v2(action, d, ip) {
    const ipHash = await this.hashIp(ip), maintenant = Date.now();
    if (!this.limite("v2:" + ipHash, 60)) return { status: 429, corps: { error: "trop de requêtes" } };

    if (action === "joueur") {
      const pseudo = propre(d.pseudo, 20), pnorm = normePseudo(pseudo);
      if (!PSEUDO_OK.test(pseudo) || pnorm.length < 3) return { status: 400, corps: { error: "pseudo" } };
      if (grossier(pseudo) || INTERDITS.some((m) => pnorm.includes(normePseudo(m)) && normePseudo(m).length >= 4)) return { status: 400, corps: { error: "grossier" } };
      const moi = d.token ? await this.session(d.token) : null;
      const autre = this.sql.exec("SELECT pid, email FROM joueurs WHERE pnorm = ?", pnorm).toArray()[0];
      if (autre && (!moi || autre.pid !== moi.pid)) return { status: 409, corps: { error: "pris", valide: !!autre.email } };
      if (moi) {
        // même appareil : on garde le joueur (et ses scores), on change seulement le pseudo
        this.sql.exec("UPDATE joueurs SET pseudo = ?, pnorm = ?, updated_at = ? WHERE pid = ?", pseudo, pnorm, maintenant, moi.pid);
        return { status: 200, corps: { token: String(d.token), ...this.profil({ ...moi, pseudo }) } };
      }
      // au plus 12 nouveaux pseudos par heure et par adresse (contre ceux qui réservent des pseudos en masse)
      if (!this.limite("h:j:" + ipHash, 12, 3600000)) return { status: 429, corps: { error: "trop de pseudos" } };
      const pid = alea(8), token = alea(32);
      this.sql.exec(`INSERT INTO joueurs (pid, pseudo, pnorm, ip_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`, pid, pseudo, pnorm, ipHash, maintenant, maintenant);
      this.sql.exec("INSERT INTO sessions (th, pid, created_at, used_at) VALUES (?, ?, ?, ?)", await sha(token), pid, maintenant, maintenant);
      return { status: 200, corps: { token, ...this.profil({ pid, pseudo, best: 0, hidden: 0 }) } };
    }

    // --- récupération du pseudo sur un autre appareil (code par e-mail) ---
    if (action === "code") {
      const email = String(d.email || "").trim().toLowerCase().slice(0, 80), ok = { status: 200, corps: { ok: true } };
      if (!/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/.test(email)) return { status: 400, corps: { error: "e-mail" } };
      // au plus 10 demandes par heure et par adresse IP, 3 par heure et par e-mail
      if (!this.limite("h:c:" + ipHash, 10, 3600000)) return { status: 429, corps: { error: "trop de codes" } };
      if (!this.limite("h:e:" + (await sha(email)), 3, 3600000)) return ok;
      const j = this.sql.exec("SELECT * FROM joueurs WHERE email = ?", email).toArray()[0];
      if (!j || j.excluded) return ok;
      const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000, code = String(n).padStart(6, "0");
      this.sql.exec("INSERT INTO codes (pid, ch, exp, essais) VALUES (?, ?, ?, 0) ON CONFLICT(pid) DO UPDATE SET ch = excluded.ch, exp = excluded.exp, essais = 0",
        j.pid, await sha(j.pid + ":" + code), maintenant + CODE_MIN * 60000);
      const lisible = code.slice(0, 3) + " " + code.slice(3);
      try {
        await this.env.EMAIL.send({
          from: EXPEDITEUR, to: email, subject: `Ton code : ${lisible}`,
          text: `Salut ${j.prenom || j.pseudo},\n\nVoici ton code pour retrouver ton pseudo « ${j.pseudo} » sur Secoue ton DA :\n\n${lisible}\n\nIl marche pendant ${CODE_MIN} minutes, une seule fois.\nSi tu n'as rien demandé, ignore ce message : ton pseudo ne bouge pas.\n\nLudovic\nhttps://sayki.studio/secoue-ton-da/`,
          html: courriel(j.prenom || j.pseudo, j.pseudo, lisible),
        });
      } catch (e) { console.error("envoi du code", e && e.code, e && e.message); }
      return ok;
    }
    if (action === "recuperer") {
      const email = String(d.email || "").trim().toLowerCase().slice(0, 80), code = String(d.code || "").replace(/\D/g, "");
      if (!this.limite("rc:" + ipHash, 10)) return { status: 429, corps: { error: "trop d'essais" } };
      const j = this.sql.exec("SELECT * FROM joueurs WHERE email = ?", email).toArray()[0];
      const c = j && this.sql.exec("SELECT * FROM codes WHERE pid = ?", j.pid).toArray()[0];
      if (!c || code.length !== 6) return { status: 400, corps: { error: "code" } };
      if (c.exp < maintenant || c.essais >= 5) { this.sql.exec("DELETE FROM codes WHERE pid = ?", j.pid); return { status: 400, corps: { error: "code-expire" } }; }
      if (c.ch !== (await sha(j.pid + ":" + code))) { this.sql.exec("UPDATE codes SET essais = essais + 1 WHERE pid = ?", j.pid); return { status: 400, corps: { error: "code" } }; }
      this.sql.exec("DELETE FROM codes WHERE pid = ?", j.pid);
      // le joueur provisoire de cet appareil (jamais validé) rejoint le pseudo retrouvé : on garde le meilleur score des deux
      let moi = this.sql.exec("SELECT * FROM joueurs WHERE pid = ?", j.pid).one();
      const avant = d.token ? await this.session(d.token) : null;
      if (avant && avant.pid !== j.pid && !avant.email) {
        if (avant.best > moi.best) this.sql.exec("UPDATE joueurs SET best = ?, best_hits = ?, best_skills = ?, best_saltos = ?, best_at = ? WHERE pid = ?", avant.best, avant.best_hits, avant.best_skills, avant.best_saltos, avant.best_at, j.pid);
        this.sql.exec("UPDATE joueurs SET parties = parties + ? WHERE pid = ?", avant.parties || 0, j.pid);
        this.sql.exec("UPDATE parties SET pid = ? WHERE pid = ?", j.pid, avant.pid);
        this.sql.exec("DELETE FROM sessions WHERE pid = ?", avant.pid);
        this.sql.exec("DELETE FROM joueurs WHERE pid = ?", avant.pid);
        moi = this.sql.exec("SELECT * FROM joueurs WHERE pid = ?", j.pid).one();
      }
      const token = alea(32);
      this.sql.exec("INSERT INTO sessions (th, pid, created_at, used_at) VALUES (?, ?, ?, ?)", await sha(token), j.pid, maintenant, maintenant);
      this.sql.exec("UPDATE joueurs SET updated_at = ? WHERE pid = ?", maintenant, j.pid);
      return { status: 200, corps: { token, ...this.profil(moi) } };
    }

    const j = await this.session(d.token);
    if (!j) return { status: 401, corps: { error: "session" } };

    if (action === "moi") return { status: 200, corps: this.profil(j) };

    if (action === "partie") {
      // une partie toutes les 5 s au plus par joueur (on peut relancer un chrono à tout moment, le décompte dure 2,4 s)
      const der = this.sql.exec("SELECT MAX(started_at) AS t FROM parties WHERE pid = ?", j.pid).one().t || 0;
      if (maintenant - der < 5000) return { status: 429, corps: { error: "trop tôt" } };
      const id = alea(24);
      this.sql.exec("INSERT INTO parties (id, pid, started_at) VALUES (?, ?, ?)", id, j.pid, maintenant);
      this.sql.exec("UPDATE joueurs SET parties = parties + 1, updated_at = ? WHERE pid = ?", maintenant, j.pid);
      if (Math.random() < 0.05) this.sql.exec("DELETE FROM parties WHERE started_at < ? AND fin = 1", maintenant - 2 * JOUR);
      return { status: 200, corps: { partie: id } };
    }

    if (action === "score") {
      const p = this.sql.exec("SELECT * FROM parties WHERE id = ? AND pid = ?", String(d.partie || "").slice(0, 60), j.pid).toArray()[0];
      if (!p) return { status: 404, corps: { error: "partie inconnue" } };
      const ok = { status: 200, corps: { best: j.best, record: false } };
      if (p.fin) return ok;
      const ecoule = (maintenant - p.started_at) / 1000;
      if (ecoule > CHRONO + GRACE) { this.sql.exec("UPDATE parties SET fin = 1 WHERE id = ?", p.id); return ok; }   // trop tard : la partie est close telle quelle
      const fin = !!d.fin;
      if (!fin && maintenant - p.last_post < 4000) return ok;
      const points = entier(d.points), hits = entier(d.hits), skills = entier(d.skills), saltos = entier(d.saltos), boules = d.boules === undefined ? 0 : entier(d.boules);
      if ([points, hits, skills, saltos, boules].includes(null) || skills > 14) return { status: 400, corps: { error: "nombres" } };
      // vraisemblance : le score d'une partie ne peut pas dépasser ce qu'on peut faire dans le temps réellement écoulé (serveur)
      const t = Math.min(CHRONO, ecoule + 3);
      // (large : une baffe en vol rapporte jusqu'à ~450, une chaîne de saltos 400 × n ; on ne veut jamais refuser un vrai joueur)
      // boules noires du mode énergie : 40 au plus par transformation, une transformation toutes les 26 s au mieux, 800 au plus chacune
      // combo en l'air : une baffe peut valoir jusqu'à 150 × 2,5 (enchaînement) × 8 (combo en l'air) × 1,5 (vrille) = 4 500
      if (boules > 40 * Math.min(4, 1 + Math.floor(t / 26)) || points > 1000 * skills + 800 * t + 4500 * hits + 300 * saltos * saltos + 800 * boules + 5000 || hits > 15 * t + 20 || saltos > t)
        return { status: 400, corps: { error: "score invraisemblable" } };
      if (points < p.points || hits < p.hits || skills < p.skills || saltos < p.saltos) return ok;   // rien ne diminue dans une partie
      this.sql.exec("UPDATE parties SET points = ?, hits = ?, skills = ?, saltos = ?, last_post = ?, fin = ? WHERE id = ?", points, hits, skills, saltos, maintenant, fin ? 1 : 0, p.id);
      let record = false;
      if (points > j.best) {
        record = true;
        this.sql.exec("UPDATE joueurs SET best = ?, best_hits = ?, best_skills = ?, best_saltos = ?, best_at = ?, updated_at = ? WHERE pid = ?", points, hits, skills, saltos, maintenant, maintenant, j.pid);
      }
      return { status: 200, corps: { best: Math.max(points, j.best), record } };
    }

    if (action === "valider") {
      const prenom = propre(d.prenom, 30), agency = propre(d.agency, 32);
      const email = String(d.email || "").trim().toLowerCase();
      if (prenom.length < 1) return { status: 400, corps: { error: "prénom" } };
      if (email.length > 80 || !/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/.test(email)) return { status: 400, corps: { error: "e-mail" } };
      if (agency && grossier(agency)) return { status: 400, corps: { error: "grossier" } };
      const autre = this.sql.exec("SELECT pid FROM joueurs WHERE email = ?", email).toArray()[0];
      if (autre && autre.pid !== j.pid) return { status: 409, corps: { error: "email-pris" } };
      this.sql.exec("UPDATE joueurs SET prenom = ?, email = ?, agency = ?, valide_at = COALESCE(valide_at, ?), updated_at = ? WHERE pid = ?", prenom, email, agency || null, maintenant, maintenant, j.pid);
      return { status: 200, corps: { valide: true, ...this.profil({ ...j, email, prenom, agency }) } };
    }
    return { status: 404, corps: { error: "inconnu" } };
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
    // version 2 : mêmes règles pour les joueurs ; les pseudos jamais validés sont effacés 30 jours après la fin du concours
    const g2 = this.sql.exec("SELECT MAX(winner_at) AS t FROM joueurs WHERE winner = 1").one().t;
    if ((g2 && maintenant > g2 + 30 * JOUR) || maintenant > FIN_CONCOURS + 90 * JOUR)
      emails += this.sql.exec("UPDATE joueurs SET email = NULL, prenom = NULL WHERE winner = 0 AND email IS NOT NULL").rowsWritten;
    this.sql.exec("DELETE FROM codes WHERE exp < ?", maintenant);
    if (maintenant > FIN_CONCOURS + 30 * JOUR) {
      lignes += this.sql.exec("DELETE FROM joueurs WHERE email IS NULL AND valide_at IS NULL AND winner = 0").rowsWritten;
      this.sql.exec("DELETE FROM sessions WHERE pid NOT IN (SELECT pid FROM joueurs)");
      this.sql.exec("DELETE FROM parties");
    }
    if (maintenant > FIN_CONCOURS + 365 * JOUR) { lignes += this.sql.exec("DELETE FROM joueurs WHERE winner = 0").rowsWritten; this.sql.exec("DELETE FROM sessions WHERE pid NOT IN (SELECT pid FROM joueurs)"); }
    if (maintenant > FIN_CONCOURS + 730 * JOUR) { lignes += this.sql.exec("DELETE FROM joueurs").rowsWritten; this.sql.exec("DELETE FROM sessions"); }
    return { emails, lignes };
  }

  admin(d) {
    const pid = String(d.pid || "");
    if (d.v === 2) switch (d.action) {
      case "liste": return { debut: DEBUT_CONCOURS, fin: FIN_CONCOURS, rows: this.sql.exec("SELECT pid, pseudo, prenom, agency, email, best AS points, best_skills AS skills, best_hits AS hits, parties, hidden, excluded, winner, ip_hash, created_at, updated_at, valide_at FROM joueurs ORDER BY best DESC, best_at ASC LIMIT 300").toArray() };
      case "masquer": return { n: this.sql.exec("UPDATE joueurs SET hidden = 1 WHERE pid = ?", pid).rowsWritten };
      case "afficher": return { n: this.sql.exec("UPDATE joueurs SET hidden = 0 WHERE pid = ?", pid).rowsWritten };
      case "exclure": return { n: this.sql.exec("UPDATE joueurs SET excluded = 1 WHERE pid = ?", pid).rowsWritten };
      case "reintegrer": return { n: this.sql.exec("UPDATE joueurs SET excluded = 0 WHERE pid = ?", pid).rowsWritten };
      case "pas-gagnant": return { n: this.sql.exec("UPDATE joueurs SET winner = 0, winner_at = NULL WHERE pid = ?", pid).rowsWritten };
      case "gagnant": return { n: this.sql.exec("UPDATE joueurs SET winner = 1, winner_at = ? WHERE pid = ?", Date.now(), pid).rowsWritten };
      case "supprimer": this.sql.exec("DELETE FROM sessions WHERE pid = ?", pid); this.sql.exec("DELETE FROM parties WHERE pid = ?", pid); return { n: this.sql.exec("DELETE FROM joueurs WHERE pid = ?", pid).rowsWritten };
      case "purger": return this.purger(typeof d.date === "number" ? d.date : Date.now());
      default: return { error: "action inconnue" };
    }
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
