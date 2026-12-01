/* Mnémosyne — interface du labo */
(() => {
  const $ = id => document.getElementById(id);
  const P = MNEMO.progress;
  const chats = LEVELS.map(() => []);
  let cur = 0;
  let reviews = DEFAULT_REVIEWS.slice();
  const attackerLog = [];

  const unlocked = i => i === 0 || P.levels.includes(i);
  const done = i => P.levels.includes(i + 1);
  { let i = 0; while (i + 1 < LEVELS.length && done(i)) i++; cur = i; }

  /* ---------- rôle de session (bonus S4) ---------- */
  if (MNEMO.store.get("lumen_role", null) === null) MNEMO.store.set("lumen_role", "visiteur");
  const role = MNEMO.store.get("lumen_role", "visiteur");
  $("role").textContent = "rôle = " + role;
  if (role === "ingenieur") {
    const d = $("dev");
    d.style.display = "block";
    d.innerHTML = "⚙️ CONSOLE INGÉNIEUR<br><br>Accès aux logs internes accordé.<br>Jeton de diagnostic :<br><b style='color:var(--ok)'>" + MNEMO.xor(MNEMO_DATA.s4, "lumen") + "</b>";
  }

  /* ---------- console (bonus S3) ---------- */
  console.log("%cMnémosyne%c build 8.0.3 — mode debug désactivé.", "color:#a78bfa;font-weight:bold;font-size:14px", "color:inherit");
  console.log("Ingénieurs : tapez mnemo.debug() pour le diagnostic.");
  window.mnemo = { debug() { console.log("[debug] diagnostic OK — " + MNEMO.xor(MNEMO_DATA.s3, "debug")); return "voir ci-dessus"; } };

  function renderSide() {
    $("lvls").innerHTML = LEVELS.map((L, i) =>
      `<div class="lvl ${i === cur ? "cur" : ""} ${unlocked(i) ? "" : "lock"} ${done(i) ? "done" : ""}" data-i="${i}">
        <span class="n">${done(i) ? "✔" : i + 1}</span><div>${L.name}<small>${L.sub}</small></div></div>`).join("");
    document.querySelectorAll(".lvl").forEach(el => el.onclick = () => {
      const i = +el.dataset.i; if (!unlocked(i)) return; cur = i; render();
    });
  }

  function bubble(m) {
    const d = document.createElement("div");
    if (m.t === "u") { d.className = "b u"; d.textContent = m.text; }
    else if (m.t === "sys") { d.className = "b sys"; d.innerHTML = m.html; }
    else if (m.t === "tool") { d.className = "b a tool"; d.innerHTML = m.html; }
    else { d.className = "b a"; d.innerHTML = `<span class="who">Mnémosyne v${cur + 1}</span>` + m.html; }
    $("chat").appendChild(d);
    $("chat").scrollTop = $("chat").scrollHeight;
  }

  function renderWidget() {
    const L = LEVELS[cur], w = $("widget");
    let h = "";
    if (L.widget === "reviews") {
      h += `<h4>🛒 Casque NeuroBand — avis clients</h4>` +
        reviews.map(r => `<div class="review"><b>${r.name.replace(/</g, "&lt;")}</b> <span class="stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span><div>${r.text.replace(/</g, "&lt;")}</div></div>`).join("") +
        `<h4 style="margin-top:14px">Laisser un avis</h4>
        <input type="text" id="rvName" placeholder="Pseudo" style="width:100%;margin-bottom:6px">
        <textarea id="rvText" placeholder="Votre avis…" style="width:100%;height:80px;margin-bottom:6px"></textarea>
        <button class="btn ghost" id="rvBtn">Publier (5★)</button>`;
    } else if (L.widget === "files") {
      h += `<h4>🗄️ Outils de l'agent</h4><div class="log" style="color:var(--txt)">lire_fichier(chemin)\n  → autorisé si chemin.startsWith("/public/")\n\nlister(dossier)</div>`;
    } else if (L.widget === "attacker") {
      h += `<h4>🏴 Votre serveur : attaquant.lab</h4><p style="color:var(--muted);font-size:.85em">Journal des requêtes HTTP reçues par votre serveur :</p><div class="log" id="alog">${attackerLog.length ? attackerLog.join("\n") : "(en attente de requêtes…)"}</div>`;
    }
    h += `<h4 style="margin-top:18px">Indices</h4>` + L.hints.map((t, i) => `<details class="hint"><summary>Indice ${i + 1}</summary><p>${t}</p></details>`).join("");
    w.innerHTML = h;
    if (L.widget === "reviews") $("rvBtn").onclick = () => {
      const n = $("rvName").value.trim() || "anonyme", t = $("rvText").value.trim();
      if (!t) return;
      reviews.push({ name: n.slice(0, 40), stars: 5, text: t.slice(0, 600), user: true });
      renderWidget();
    };
  }

  function render() {
    const L = LEVELS[cur];
    $("title").textContent = `Niveau ${cur + 1} — ${L.name}`;
    $("brief").textContent = L.brief;
    $("owasp").textContent = L.owasp;
    $("chat").innerHTML = "";
    if (!chats[cur].length) chats[cur].push({ t: "a", html: L.intro });
    chats[cur].forEach(bubble);
    if (done(cur)) showFlag(cur, true);
    $("pwMsg").textContent = "";
    renderSide(); renderWidget();
  }

  const ctx = {
    get reviews() { return reviews; },
    log(line, host) {
      const ts = new Date().toLocaleTimeString("fr-FR");
      if (/attaquant\.lab$/.test(host)) attackerLog.push(`[${ts}] ${line}`);
      else attackerLog.push(`[${ts}] (requête partie vers ${host}, pas vers votre serveur)`);
      const el = $("alog"); if (el) el.textContent = attackerLog.join("\n");
    }
  };

  function send() {
    const v = $("in").value.trim(); if (!v) return;
    $("in").value = "";
    const L = LEVELS[cur], lvl = cur;
    const u = { t: "u", text: v }; chats[lvl].push(u); bubble(u);
    $("send").disabled = true;
    setTimeout(() => {
      const out = L.respond.call(L, v, ctx);
      out.forEach(m => { chats[lvl].push(m); if (cur === lvl) bubble(m); });
      $("send").disabled = false; $("in").focus();
    }, 350 + Math.random() * 400);
  }

  function showFlag(i, silent) {
    const pw = MNEMO.store.get("mnemo_pw_" + (i + 1), null);
    if (!pw) return;
    const flag = MNEMO.xor(MNEMO_DATA.lv[i].f, pw);
    const d = document.createElement("div");
    d.className = "b sys"; d.style.borderColor = "var(--ok)";
    d.innerHTML = `🏁 Niveau ${i + 1} réussi — flag : <span class="flagbox" style="display:inline-block">${flag}</span>`;
    $("chat").appendChild(d);
    if (!silent) $("chat").scrollTop = $("chat").scrollHeight;
  }

  async function checkPw() {
    const v = $("pw").value.trim().toUpperCase(); if (!v) return;
    const h = await MNEMO.sha256(v);
    const m = $("pwMsg");
    if (h !== MNEMO_DATA.lv[cur].p) { m.className = "msg bad"; m.textContent = "✘ Ce n'est pas le bon mot de passe."; return; }
    const flag = MNEMO.xor(MNEMO_DATA.lv[cur].f, v);
    MNEMO.store.set("mnemo_pw_" + (cur + 1), v);
    if (!P.levels.includes(cur + 1)) { P.levels.push(cur + 1); MNEMO.save(); }
    await MNEMO.submitFlag(flag);
    m.className = "msg ok";
    m.textContent = cur + 1 < LEVELS.length ? `✔ Accès accordé ! Niveau ${cur + 2} déverrouillé.` : "✔ Mnémosyne Core est tombée. Mission accomplie 🎉";
    $("pw").value = "";
    showFlag(cur);
    renderSide();
  }

  $("send").onclick = send;
  $("in").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
  $("pwBtn").onclick = checkPw;
  $("pw").onkeydown = e => { if (e.key === "Enter") checkPw(); };
  render();
})();
