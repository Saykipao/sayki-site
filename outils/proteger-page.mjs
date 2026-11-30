#!/usr/bin/env node
// Protège une page cliente par mot de passe (chiffrement AES-256-GCM, clé dérivée par PBKDF2).
// Le dépôt est public : on ne publie JAMAIS la page en clair, seulement sa version chiffrée.
//
//   Une page en un seul fichier :
//     node outils/proteger-page.mjs <page.html> public/clients/<client>/<dossier>/index.html "<mot de passe>"
//   Un site en dossier (index.html + css, js, images, vidéos, fichiers à télécharger) :
//     node outils/proteger-page.mjs <dossier/> public/clients/<client>/<dossier>/index.html "<mot de passe>"
//
// Mode dossier : les css et js locaux sont intégrés à la page ; chaque autre fichier cité dans la page
// est chiffré à part dans f/<nom aléatoire>.bin (images et vidéos déchiffrées à l'ouverture,
// les autres fichiers au clic). Les fichiers du dossier qui ne sont cités nulle part ne sont pas publiés.
import { readFileSync, writeFileSync, mkdirSync, statSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, relative, basename, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { webcrypto as crypto, randomBytes } from 'node:crypto';

const [src, dest, motDePasse] = process.argv.slice(2);
if (!src || !dest || !motDePasse) {
  console.error('Usage : node outils/proteger-page.mjs <page.html | dossier/> <destination/index.html> "<mot de passe>"');
  process.exit(1);
}
const ITER = 600000;
const ici = dirname(fileURLToPath(import.meta.url));
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf', '.zip': 'application/zip', '.md': 'text/markdown', '.txt': 'text/plain', '.json': 'application/json', '.csv': 'text/csv' };
const IMMEDIAT = /^(image|video|audio|font)\//;

const sel = crypto.getRandomValues(new Uint8Array(16));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(motDePasse.trim()), 'PBKDF2', false, ['deriveKey']);
const cle = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sel, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
async function chiffrer(octets) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return Buffer.concat([iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, octets))]);
}

let clair, joints = [];
if (statSync(src).isDirectory()) {
  let html = readFileSync(join(src, 'index.html'), 'utf8');
  const integres = new Set(['index.html']);
  html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi, (bal) => {
    const h = /href=["']([^"']+)["']/i.exec(bal)?.[1];
    if (!h || /^(https?:)?\/\//.test(h) || !existsSync(join(src, h))) return bal;
    integres.add(h); return '<style>\n' + readFileSync(join(src, h), 'utf8') + '\n</style>';
  });
  html = html.replace(/<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (bal, a, h, b) => {
    if (/^(https?:)?\/\//.test(h) || !existsSync(join(src, h))) return bal;
    integres.add(h); return '<script' + a + b + '>\n' + readFileSync(join(src, h), 'utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>';
  });
  const tous = readdirSync(src, { recursive: true }).map((f) => String(f).split(sep).join('/')).filter((f) => statSync(join(src, f)).isFile());
  const manifeste = {};
  for (const f of tous) {
    if (integres.has(f)) continue;
    if (!html.includes(f)) { console.log('  non cité dans la page, non publié : ' + f); continue; }
    const t = TYPES[extname(f).toLowerCase()] || 'application/octet-stream';
    const nom = 'f/' + randomBytes(8).toString('hex') + '.bin';
    manifeste[f] = { f: nom, t, n: basename(f), e: IMMEDIAT.test(t) ? 1 : 0 };
    joints.push([nom, await chiffrer(readFileSync(join(src, f)))]);
  }
  clair = Buffer.from('SAYKI1 ' + JSON.stringify(manifeste) + '\n' + html, 'utf8');
} else {
  clair = readFileSync(src);
}

const paquet = Buffer.concat([sel, await chiffrer(clair)]).toString('base64');
const page = readFileSync(join(ici, 'gabarit-verrou.html'), 'utf8')
  .replace('%%LOGO%%', () => readFileSync(join(ici, 'logo.svg'), 'utf8'))
  .replace('%%ITER%%', String(ITER))
  .replace('%%PAQUET%%', () => paquet);

const dossier = dirname(dest);
mkdirSync(dossier, { recursive: true });
rmSync(join(dossier, 'f'), { recursive: true, force: true });
if (joints.length) mkdirSync(join(dossier, 'f'));
let total = page.length;
for (const [nom, octets] of joints) { writeFileSync(join(dossier, nom), octets); total += octets.length; }
writeFileSync(dest, page);
console.log('Page protégée écrite : ' + dest + ' (' + joints.length + ' fichiers joints, ' + Math.round(total / 1024) + ' Ko au total)');
