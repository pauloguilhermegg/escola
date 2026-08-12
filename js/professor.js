const ProfessorUI = {
  sidebarLinks: [
    ["inicio", "⌂", "Painel"],
    ["conteudos", "▤", "Conteúdos"],
    ["exercicios-professor", "✓", "Exercícios"],
    ["avisos", "!", "Avisos"],
  ],
  buildSidebar(active) {
    return this.sidebarLinks
      .map(([k, i, t]) => {
        const page = k === "exercicios-professor" ? "exercicios-professor.html" : k + ".html";
        return `<a class="${active === k ? "active" : ""}" href="${page}" aria-label="${t}"><span aria-hidden="true">${i}</span>${t}</a>`;
      })
      .join("");
  },
  layout(user, content, active) {
    return `<div class="app-shell"><header class="app-header" role="banner"><a class="brand" href="../index.html" aria-label="Voltar à página inicial"><span class="brand-mark" aria-hidden="true">PS</span><span>Ponte do Saber</span></a><div style="display:flex;align-items:center;gap:12px"><button class="app-sidebar-toggle mobile-nav-toggle" onclick="document.querySelector('.sidebar').classList.toggle('mobile-open')" aria-label="Abrir menu de navegação">☰ Menu</button><div style="text-align:right" aria-live="polite"><b style="font-size:13px">${esc(user.name)}</b><small style="display:block;color:#718698;font-size:10px;text-transform:capitalize">Professor(a)</small></div><button class="btn btn-secondary" onclick="Auth.logout()" aria-label="Sair da conta">Sair</button></div></header><div class="app-body"><aside class="sidebar" role="navigation" aria-label="Menu do professor"><div class="eyebrow" style="padding:0 12px">MENU</div><nav>${this.buildSidebar(active)}</nav><div style="margin-top:auto;padding:24px 12px;border-top:1px solid #e5ecf3;text-align:center;font-size:11px;color:#8b9ab3"><img src="../assets/images/escola-logo.png" alt="E.B.M. Manoel Gomes Baltazar" style="width:48px;height:48px;object-fit:contain;margin-bottom:12px;opacity:0.9"><div style="font-weight:600;color:#5a6f87;margin-bottom:3px">E.B.M.</div><div style="font-weight:600;color:#5a6f87;font-size:10px">Manoel Gomes Baltazar</div><div style="font-size:10px;color:#9eb5c6;margin-top:4px">Maracajá – SC</div></div></aside><main class="main" id="main" role="main" tabindex="-1">${content}</main></div><footer style="padding:16px;border-top:1px solid #dbe6ef;font-size:12px;color:#9eb5c6;text-align:center"><strong style="color:#7a94a8">E.B.M. Manoel Gomes Baltazar</strong> • Maracajá – SC</footer></div><div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  },
  subjectOptions(db, sel) {
    return db.subjects
      .map(
        (s) => `<option value="${s.id}" ${sel === s.id ? "selected" : ""}>${esc(s.name)}</option>`
      )
      .join("");
  },
  contentForm(db, onSubmit) {
    return `<form id="contentForm" class="auth-form" aria-label="Formulário de publicação de conteúdo"><div class="field"><label for="fsub">Disciplina</label><select id="fsub" required>${this.subjectOptions(db)}</select></div><div class="field"><label for="fterm">Trimestre</label><select id="fterm" required><option>1º trimestre</option><option selected>2º trimestre</option><option>3º trimestre</option></select></div><div class="field"><label for="ftitle">Título</label><input id="ftitle" required placeholder="Ex.: Revisão para a prova" autocomplete="off"></div><div class="field"><label for="fdesc">Descrição curta</label><input id="fdesc" required placeholder="Em 1 frase, do que se trata esse conteúdo?"></div><div class="field"><label for="fbody">Conteúdo</label><textarea id="fbody" rows="7" required placeholder="Escreva o conteúdo completo do material para o aluno revisar..."></textarea></div><div class="field"><label><input id="flight" type="checkbox" checked> Marcar como material leve (texto simples, sem mídia pesada)</label></div><div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="document.querySelector('.modal-backdrop').remove()">Cancelar</button><button class="btn btn-primary" type="submit">Publicar conteúdo</button></div></form>`;
  },
  exerciseForm(db, onSubmit) {
    return `<form id="exerciseForm" class="auth-form" aria-label="Formulário de criação de exercício"><div class="field"><label for="esub">Disciplina</label><select id="esub" required>${this.subjectOptions(db)}</select></div><div class="field"><label for="eq">Pergunta</label><textarea id="eq" rows="3" required placeholder="Escreva a pergunta do exercício..."></textarea></div><div class="field"><label for="eo0">Alternativa A</label><input id="eo0" required></div><div class="field"><label for="eo1">Alternativa B</label><input id="eo1" required></div><div class="field"><label for="eo2">Alternativa C</label><input id="eo2" required></div><div class="field"><label for="eo3">Alternativa D</label><input id="eo3" required></div><div class="field"><label for="eans">Resposta correta</label><select id="eans" required><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div><div class="field"><label for="eexp">Explicação curta</label><textarea id="eexp" rows="3" required placeholder="Explique por que a resposta correta é a correta. Isso ajuda o aluno a aprender com o erro."></textarea></div><div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="document.querySelector('.modal-backdrop').remove()">Cancelar</button><button class="btn btn-primary" type="submit">Criar exercício</button></div></form>`;
  },
  noticeForm(db) {
    return `<form id="noticeForm" class="auth-form" aria-label="Formulário de novo aviso"><div class="field"><label for="nsub">Disciplina</label><select id="nsub" required>${this.subjectOptions(db)}</select></div><div class="field"><label for="ntitle">Título do aviso</label><input id="ntitle" required placeholder="Ex.: Nova lista de exercícios"></div><div class="field"><label for="ntext">Mensagem</label><textarea id="ntext" rows="5" required placeholder="Explique detalhes, prazos ou instruções para os alunos..."></textarea></div><div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="document.querySelector('.modal-backdrop').remove()">Cancelar</button><button class="btn btn-primary" type="submit">Publicar aviso</button></div></form>`;
  },
};
function persist(db) {
  Store.set(db);
}
function newContentFlow(db, author) {
  modal("Publicar conteúdo", ProfessorUI.contentForm(db));
  const f = document.getElementById("contentForm");
  f.onsubmit = (e) => {
    e.preventDefault();
    const bodyEl = document.getElementById("fbody");
    bodyEl.value = bodyEl.value.trim();
    if (bodyEl.value.length < 8) {
      toast("Escreva um conteúdo um pouco mais completo.");
      return;
    }
    db.contents.push({
      id: "c" + Date.now(),
      subjectId: fsub.value,
      term: fterm.value,
      title: ftitle.value.trim(),
      description: fdesc.value.trim(),
      body: bodyEl.value,
      light: flight.checked,
      author: author.name,
    });
    persist(db);
    toast("Conteúdo publicado e disponível para alunos.");
    setTimeout(() => location.reload(), 700);
  };
}
function newExerciseFlow(db) {
  modal("Criar exercício", ProfessorUI.exerciseForm(db));
  const f = document.getElementById("exerciseForm");
  f.onsubmit = (e) => {
    e.preventDefault();
    db.exercises.push({
      id: "e" + Date.now(),
      subjectId: esub.value,
      contentId: null,
      question: eq.value.trim(),
      options: [eo0.value.trim(), eo1.value.trim(), eo2.value.trim(), eo3.value.trim()],
      answer: Number(eans.value),
      explanation: eexp.value.trim(),
    });
    persist(db);
    toast("Exercício publicado.");
    setTimeout(() => location.reload(), 700);
  };
}
function newNoticeFlow(db) {
  modal("Novo aviso", ProfessorUI.noticeForm(db));
  const f = document.getElementById("noticeForm");
  f.onsubmit = (e) => {
    e.preventDefault();
    db.announcements.unshift({
      id: "a" + Date.now(),
      title: ntitle.value.trim(),
      text: ntext.value.trim(),
      subjectId: nsub.value,
      date: new Date().toLocaleDateString("pt-BR"),
    });
    persist(db);
    toast("Aviso publicado.");
    setTimeout(() => location.reload(), 600);
  };
}
