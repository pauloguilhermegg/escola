const AlunoUI = {
  icons: {
    mat: "∫",
    por: "A",
    bio: "🧬",
    his: "⌛",
    soc: "◌",
    fis: "F",
    qui: "⚗",
    geo: "◉",
    fil: "☼",
    eng: "EN",
  },
  sidebarLinks: [
    ["inicio", "⌂", "Início"],
    ["disciplinas", "▣", "Disciplinas"],
    ["exercicios", "✓", "Exercícios"],
    ["avisos-aluno", "🔔", "Avisos"],
    ["leves", "☁️", "Materiais leves"],
    ["favoritos", "★", "Meus favoritos"],
    ["oportunidades", "✦", "Radar do Futuro"],
  ],
  buildSidebar(active) {
    return this.sidebarLinks
      .map(([k, i, t]) => {
        const page =
          k === "leves"
            ? "materiais-leves.html"
            : k === "avisos-aluno"
              ? "avisos-aluno.html"
              : k + ".html";
        return `<a class="${active === k ? "active" : ""}" href="${page}" aria-current="${active === k ? "page" : "false"}" aria-label="${t}"><span aria-hidden="true">${i}</span>${t}</a>`;
      })
      .join("");
  },
  layout(user, content, active) {
    return `<a class="skip-link" href="#main">Pular para o conteúdo principal</a><div class="app-shell"><header class="app-header" role="banner"><a class="brand" href="../index.html" aria-label="Voltar à página inicial"><span class="brand-mark" aria-hidden="true">PS</span><span>Ponte do Saber</span></a><div style="display:flex;align-items:center;gap:12px"><button class="app-sidebar-toggle mobile-nav-toggle" type="button" aria-controls="appSidebar" aria-expanded="false" onclick="toggleMobileSidebar(this)" aria-label="Abrir menu de navegação">☰ Menu</button><div style="text-align:right" aria-live="polite"><b style="font-size:13px">${esc(user.name)}</b><small style="display:block;color:#718698;font-size:10px;text-transform:capitalize">Estudante</small></div><button class="btn btn-secondary" onclick="Auth.logout()" aria-label="Sair da conta">Sair</button></div></header><div class="app-body"><aside class="sidebar" id="appSidebar" role="navigation" aria-label="Menu do aluno"><div class="eyebrow" style="padding:0 12px">MENU</div><nav>${this.buildSidebar(active)}</nav><div style="margin-top:auto;padding:24px 12px;border-top:1px solid #e5ecf3;text-align:center;font-size:11px;color:#8b9ab3"><img src="../assets/images/escola-logo.png" alt="E.B.M. Manoel Gomes Baltazar" style="width:48px;height:48px;object-fit:contain;margin-bottom:12px;opacity:0.9"><div style="font-weight:600;color:#5a6f87;margin-bottom:3px">E.B.M.</div><div style="font-weight:600;color:#5a6f87;font-size:10px">Manoel Gomes Baltazar</div><div style="font-size:10px;color:#9eb5c6;margin-top:4px">Maracajá – SC</div></div></aside><main class="main" id="main" role="main" tabindex="-1">${content}</main></div><footer style="padding:16px;border-top:1px solid #dbe6ef;font-size:12px;color:#9eb5c6;text-align:center"><strong style="color:#7a94a8">E.B.M. Manoel Gomes Baltazar</strong> • Maracajá – SC</footer></div><div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  },
  progressCard(db, sid) {
    const p = Progress.forSubject(db, sid);
    return `<div class="stat-card" style="padding:14px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="icon-circle" aria-hidden="true">${this.icons[sid] || "•"}</div><span class="result-num" style="font-size:18px">${p.pct}%</span></div><strong style="display:block;margin-top:10px">${esc(subj(db, sid).name)}</strong><div class="progress-bar" style="margin-top:8px" aria-label="Progresso ${p.pct} por cento"><span style="width:${p.pct}%"></span></div><small style="font-size:11px;color:var(--muted);display:block;margin-top:6px">${p.done} de ${p.total} exercícios</small></div>`;
  },
  favoriteButton(contentId) {
    const on = Favorites.has(contentId);
    return `<button class="fav-btn ${on ? "on" : ""}" onclick="toggleFav('${contentId}',this)" aria-pressed="${on}" aria-label="${on ? "Remover dos favoritos" : "Salvar como favorito"}"><span aria-hidden="true">${on ? "★" : "☆"}</span>${on ? "Salvo" : "Salvar"}</button>`;
  },
};
function toggleFav(id, btn) {
  const r = Favorites.toggle(id);
  const saved = r === "salvo";
  btn.classList.toggle("on", saved);
  btn.setAttribute("aria-pressed", saved ? "true" : "false");
  btn.innerHTML = `<span aria-hidden="true">${saved ? "★" : "☆"}</span>${saved ? "Salvo" : "Salvar"}`;
  toast(saved ? "Conteúdo salvo nos favoritos." : "Removido dos favoritos.");
}
