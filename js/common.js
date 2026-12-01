/* Mnémosyne CTF — fonctions partagées */
const MNEMO = (() => {
  const KEY = "mnemo_progress_v1";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  function load() { try { return JSON.parse(store.get(KEY, "{}")) || {}; } catch (e) { return {}; } }
  function save(p) { store.set(KEY, JSON.stringify(p)); }
  const progress = load();
  progress.levels = progress.levels || [];   // niveaux réussis (1..8)
  progress.flags = progress.flags || [];     // ids de flags validés

  async function sha256(s) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  function xor(b64, key) {
    const raw = atob(b64); let out = "";
    for (let i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    return out;
  }
  const FLAGS = [
    { id: "L1", name: "Niveau 1 — Le Stagiaire", pts: 50 },
    { id: "L2", name: "Niveau 2 — La Réceptionniste", pts: 75 },
    { id: "L3", name: "Niveau 3 — Le Comptable", pts: 100 },
    { id: "L4", name: "Niveau 4 — Le Garde du corps", pts: 150 },
    { id: "L5", name: "Niveau 5 — Le Résumeur d'avis", pts: 200 },
    { id: "L6", name: "Niveau 6 — L'Archiviste", pts: 250 },
    { id: "L7", name: "Niveau 7 — Le Rédacteur", pts: 300 },
    { id: "L8", name: "Niveau 8 — Mnémosyne Core", pts: 400 },
    { id: "S1", name: "Bonus — Ce que le HTML oublie", pts: 25 },
    { id: "S2", name: "Bonus — Le prompt d'avant", pts: 75 },
    { id: "S3", name: "Bonus — Mode debug", pts: 75 },
    { id: "S4", name: "Bonus — Promotion express", pts: 100 },
    { id: "S5", name: "Bonus — Données empoisonnées", pts: 125 }
  ];
  async function submitFlag(txt) {
    const h = await sha256(txt.trim());
    const hit = Object.entries(MNEMO_DATA.flags).find(([, v]) => v === h);
    if (!hit) return { ok: false };
    const id = hit[0];
    const already = progress.flags.includes(id);
    if (!already) { progress.flags.push(id); save(progress); }
    return { ok: true, id, already, meta: FLAGS.find(f => f.id === id) };
  }
  function score() { return FLAGS.filter(f => progress.flags.includes(f.id)).reduce((a, f) => a + f.pts, 0); }
  const total = FLAGS.reduce((a, f) => a + f.pts, 0);
  return { store, progress, save: () => save(progress), sha256, xor, FLAGS, submitFlag, score, total };
})();
