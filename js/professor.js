const ProfessorUI = {
  sidebarLinks: [
    ["inicio", "⌂", "Painel"],
    ["conteudos", "▤", "Conteúdos"],
    ["exercicios-professor", "✓", "Exercícios"],
    ["avisos", "!", "Avisos"]
  ],

  buildSidebar(active) {
    return this.sidebarLinks.map(([key, symbol, label]) => {
      const page = key === "exercicios-professor" ? "exercicios-professor.html" : key + ".html";
      return '<a class="' + (active === key ? "active" : "") + '" href="' + page +
        '" aria-current="' + (active === key ? "page" : "false") + '">' +
        '<span aria-hidden="true">' + symbol + "</span>" + label + "</a>";
    }).join("");
  },

  layout(user, content, active) {
    return '<a class="skip-link" href="#main">Pular para o conteúdo principal</a><div class="app-shell">' +
      '<header class="app-header" role="banner">' +
        '<a class="brand" href="../index.html" aria-label="Voltar à página inicial">' +
          '<span class="brand-mark" aria-hidden="true">PS</span><span>Ponte do Saber</span></a>' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<button class="app-sidebar-toggle mobile-nav-toggle" type="button" ' +
            'aria-controls="professorNavigation" aria-expanded="false" onclick="toggleMobileSidebar(this)">☰ Menu</button>' +
          '<div style="text-align:right" aria-live="polite"><b style="font-size:13px">' + esc(user.name) +
            '</b><small style="display:block;color:#718698;font-size:10px">Professor(a)</small></div>' +
          '<button class="btn btn-secondary" type="button" onclick="Auth.logout()" aria-label="Sair da conta">Sair</button>' +
        '</div>' +
      '</header>' +
      '<div class="app-body">' +
        '<aside class="sidebar" id="professorNavigation" role="navigation" aria-label="Menu do professor">' +
          '<div class="eyebrow" style="padding:0 12px">MENU</div><nav>' + this.buildSidebar(active) + '</nav>' +
          '<div style="margin-top:auto;padding:24px 12px;border-top:1px solid #e5ecf3;text-align:center;font-size:11px;color:#8b9ab3">' +
            '<img src="../assets/images/escola-logo.png" alt="" width="48" height="48" style="object-fit:contain;margin-bottom:12px;opacity:.9">' +
            '<div style="font-weight:600;color:#5a6f87;margin-bottom:3px">E.B.M.</div>' +
            '<div style="font-weight:600;color:#5a6f87;font-size:10px">Manoel Gomes Baltazar</div>' +
            '<div style="font-size:10px;color:#9eb5c6;margin-top:4px">Maracajá – SC</div>' +
          '</div>' +
        '</aside>' +
        '<main class="main" id="main" role="main" tabindex="-1">' + content + '</main>' +
      '</div>' +
      '<footer style="padding:16px;border-top:1px solid #dbe6ef;font-size:12px;color:#9eb5c6;text-align:center">' +
        '<strong style="color:#7a94a8">E.B.M. Manoel Gomes Baltazar</strong> • Maracajá – SC</footer>' +
      '</div><div class="toast" id="toast" role="status" aria-live="polite"></div>';
  },

  subjectOptions(db, selectedId) {
    return (db.subjects || []).map((subject) =>
      '<option value="' + esc(subject.id) + '"' +
      (selectedId === subject.id ? " selected" : "") + ">" + esc(subject.name) + "</option>"
    ).join("");
  },

  contentOptions(db, subjectId) {
    return '<option value="">Não vincular a um conteúdo específico</option>' +
      (db.contents || []).filter((item) => !subjectId || item.subjectId === subjectId).map((item) =>
        '<option value="' + esc(item.id) + '">' + esc(item.title) + " — " +
        esc(subj(db, item.subjectId).name) + " • " + esc(item.term || "Trimestre não definido") + "</option>"
      ).join("");
  },

  contentForm(db) {
    return '<form id="contentForm" class="auth-form" aria-label="Formulário de publicação de conteúdo" novalidate>' +
      '<div class="field"><label for="fsub">Disciplina</label><select id="fsub" name="subjectId" required>' +
        this.subjectOptions(db) + '</select></div>' +
      '<div class="field"><label for="fterm">Trimestre</label><select id="fterm" name="term" required>' +
        '<option value="1º trimestre">1º trimestre</option><option value="2º trimestre" selected>2º trimestre</option>' +
        '<option value="3º trimestre">3º trimestre</option></select></div>' +
      '<div class="field"><label for="ftitle">Título</label><input id="ftitle" name="title" required minlength="4" maxlength="120" autocomplete="off" placeholder="Ex.: Revisão para a prova"></div>' +
      '<div class="field"><label for="fdesc">Descrição curta</label><input id="fdesc" name="description" required minlength="10" maxlength="240" placeholder="Explique em uma frase o que o aluno vai aprender."></div>' +
      '<div class="field"><label for="fbody">Conteúdo</label><textarea id="fbody" name="body" rows="7" required minlength="20" maxlength="12000" placeholder="Organize a explicação, exemplos e conceitos importantes."></textarea>' +
        '<small class="small-muted">Mínimo de 20 caracteres. Não inclua informações pessoais de alunos.</small></div>' +
      '<div class="field"><label><input id="flight" name="light" type="checkbox" checked> Marcar como material leve (texto simples, sem mídia pesada)</label></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>' +
        '<button class="btn btn-primary" type="submit">Publicar conteúdo</button></div>' +
      '<p class="form-message" id="contentFormError" role="alert" aria-live="polite"></p></form>';
  },

  exerciseForm(db) {
    return '<form id="exerciseForm" class="auth-form" aria-label="Formulário de criação de exercício" novalidate>' +
      '<div class="field"><label for="esub">Disciplina</label><select id="esub" name="subjectId" required>' + this.subjectOptions(db) + '</select></div>' +
      '<div class="field"><label for="econtent">Conteúdo relacionado (opcional)</label><select id="econtent" name="contentId">' + this.contentOptions(db, db.subjects && db.subjects[0] && db.subjects[0].id) + '</select><small class="small-muted">Só aparecem conteúdos da disciplina selecionada.</small></div>' +
      '<div class="field"><label for="eterm">Trimestre da atividade</label><select id="eterm" name="term" required><option value="1º trimestre">1º trimestre</option><option value="2º trimestre">2º trimestre</option><option value="3º trimestre">3º trimestre</option></select><small class="small-muted" id="eTermHelp" aria-live="polite">Ao vincular um conteúdo, o trimestre será definido pelo conteúdo.</small></div>' +
      '<div class="field"><label for="eq">Pergunta</label><textarea id="eq" name="question" rows="3" required minlength="10" maxlength="500" placeholder="Escreva uma pergunta clara e objetiva."></textarea></div>' +
      '<div class="field"><label for="eo0">Alternativa A</label><input id="eo0" name="optionA" required maxlength="180"></div>' +
      '<div class="field"><label for="eo1">Alternativa B</label><input id="eo1" name="optionB" required maxlength="180"></div>' +
      '<div class="field"><label for="eo2">Alternativa C</label><input id="eo2" name="optionC" required maxlength="180"></div>' +
      '<div class="field"><label for="eo3">Alternativa D</label><input id="eo3" name="optionD" required maxlength="180"></div>' +
      '<div class="field"><label for="eans">Resposta correta</label><select id="eans" name="answer" required>' +
        '<option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div>' +
      '<div class="field"><label for="eexp">Explicação da resposta</label><textarea id="eexp" name="explanation" rows="3" required minlength="10" maxlength="1200" placeholder="Explique o raciocínio, inclusive o conceito que o aluno deve revisar."></textarea></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>' +
        '<button class="btn btn-primary" type="submit">Criar exercício</button></div>' +
      '<p class="form-message" id="exerciseFormError" role="alert" aria-live="polite"></p></form>';
  },

  noticeForm(db) {
    return '<form id="noticeForm" class="auth-form" aria-label="Formulário de novo aviso" novalidate>' +
      '<div class="field"><label for="nsub">Disciplina</label><select id="nsub" name="subjectId" required>' + this.subjectOptions(db) + '</select></div>' +
      '<div class="field"><label for="ntitle">Título do aviso</label><input id="ntitle" name="title" required minlength="4" maxlength="120" placeholder="Ex.: Nova lista de exercícios"></div>' +
      '<div class="field"><label for="ntext">Mensagem</label><textarea id="ntext" name="message" rows="5" required minlength="10" maxlength="2000" placeholder="Explique detalhes, prazos ou instruções. Evite expor dados pessoais."></textarea></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>' +
        '<button class="btn btn-primary" type="submit">Publicar aviso</button></div>' +
      '<p class="form-message" id="noticeFormError" role="alert" aria-live="polite"></p></form>';
  }
};

function createDemoRecordId(prefix, collection) {
  const records = Array.isArray(collection) ? collection : [];
  const existing = new Set(records.map((item) => item && item.id).filter(Boolean));
  let id;
  do {
    const token = window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
    id = prefix + "-" + token;
  } while (existing.has(id));
  return id;
}

function persistProfessorChange(db, successMessage) {
  const saved = Store.set(db);
  if (!saved) {
    toast("O navegador bloqueou o armazenamento. A alteração fica apenas nesta sessão e pode ser perdida ao sair ou atualizar a página.");
    return false;
  }
  closeModal();
  toast(successMessage);
  window.setTimeout(() => window.location.reload(), 450);
  return true;
}

function fieldValue(form, id) {
  const field = form.querySelector("#" + id);
  return field ? String(field.value || "").trim() : "";
}

function showFormError(form, id, message) {
  const error = form.querySelector("#" + id);
  if (error) error.textContent = message;
}

function newContentFlow(db, author) {
  modal("Publicar conteúdo", ProfessorUI.contentForm(db));
  const form = document.getElementById("contentForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = fieldValue(form, "ftitle");
    const description = fieldValue(form, "fdesc");
    const body = fieldValue(form, "fbody");
    const subjectId = fieldValue(form, "fsub");
    const term = fieldValue(form, "fterm");
    const allowedTerms = new Set(["1º trimestre", "2º trimestre", "3º trimestre"]);

    if (title.length < 4 || description.length < 10 || body.length < 20) {
      showFormError(form, "contentFormError", "Confira o título (4 caracteres), a descrição (10) e o conteúdo (20).");
      return;
    }
    if (!db.subjects.some((subject) => subject.id === subjectId) || !allowedTerms.has(term)) {
      showFormError(form, "contentFormError", "Selecione uma disciplina e um trimestre válidos.");
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    const nextDb = Store.clone(db);
    nextDb.contents.push({
      id: createDemoRecordId("content", nextDb.contents),
      subjectId,
      term,
      title,
      description,
      body,
      light: Boolean(form.querySelector("#flight") && form.querySelector("#flight").checked),
      author: String(author && author.name || "Professor(a)").slice(0, 80),
      createdAt: new Date().toISOString()
    });
    if (!persistProfessorChange(nextDb, "Conteúdo publicado para a demonstração.")) {
      if (button) button.disabled = false;
    }
  });
}

function newExerciseFlow(db) {
  modal("Criar exercício", ProfessorUI.exerciseForm(db));
  const form = document.getElementById("exerciseForm");
  if (!form) return;

  const subjectField = form.querySelector("#esub");
  const contentField = form.querySelector("#econtent");
  const termField = form.querySelector("#eterm");
  const termHelp = form.querySelector("#eTermHelp");

  const syncContentAndTerm = () => {
    const previousContentId = fieldValue(form, "econtent");
    const subjectId = fieldValue(form, "esub");
    contentField.innerHTML = ProfessorUI.contentOptions(db, subjectId);
    if (Array.from(contentField.options).some((option) => option.value === previousContentId)) {
      contentField.value = previousContentId;
    }
    const linkedContent = db.contents.find((item) => item.id === contentField.value && item.subjectId === subjectId);
    if (linkedContent && ["1º trimestre", "2º trimestre", "3º trimestre"].includes(linkedContent.term)) {
      termField.value = linkedContent.term;
      termField.disabled = true;
      termHelp.textContent = "Trimestre definido pelo conteúdo vinculado: " + linkedContent.term + ".";
    } else {
      termField.disabled = false;
      termHelp.textContent = "Sem conteúdo vinculado, selecione o trimestre ao qual esta atividade pertence.";
    }
  };

  subjectField.addEventListener("change", syncContentAndTerm);
  contentField.addEventListener("change", syncContentAndTerm);
  syncContentAndTerm();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = fieldValue(form, "eq");
    const explanation = fieldValue(form, "eexp");
    const subjectId = fieldValue(form, "esub");
    const contentId = fieldValue(form, "econtent");
    const selectedTerm = fieldValue(form, "eterm");
    const options = ["eo0", "eo1", "eo2", "eo3"].map((id) => fieldValue(form, id));
    const answer = Number(fieldValue(form, "eans"));
    const distinctOptions = new Set(options.map((option) => option.normalize("NFKC").toLocaleLowerCase("pt-BR")));
    const linkedContent = contentId ? db.contents.find((item) => item.id === contentId) : null;
    const allowedTerms = new Set(["1º trimestre", "2º trimestre", "3º trimestre"]);

    if (question.length < 10 || explanation.length < 10 || options.some((option) => !option)) {
      showFormError(form, "exerciseFormError", "Escreva uma pergunta, quatro alternativas e uma explicação com pelo menos 10 caracteres.");
      return;
    }
    if (distinctOptions.size !== options.length) {
      showFormError(form, "exerciseFormError", "As quatro alternativas precisam ser diferentes.");
      return;
    }
    if (!db.subjects.some((subject) => subject.id === subjectId) || !Number.isInteger(answer) || answer < 0 || answer > 3) {
      showFormError(form, "exerciseFormError", "Selecione uma disciplina e uma resposta correta válidas.");
      return;
    }
    if (!allowedTerms.has(selectedTerm)) {
      showFormError(form, "exerciseFormError", "Selecione um dos três trimestres.");
      return;
    }
    if (contentId && (!linkedContent || linkedContent.subjectId !== subjectId)) {
      showFormError(form, "exerciseFormError", "O conteúdo relacionado deve pertencer à disciplina selecionada.");
      return;
    }
    if (linkedContent && (!allowedTerms.has(linkedContent.term) || selectedTerm !== linkedContent.term)) {
      showFormError(form, "exerciseFormError", "O trimestre precisa corresponder ao conteúdo vinculado. Selecione novamente o conteúdo.");
      syncContentAndTerm();
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    const nextDb = Store.clone(db);
    nextDb.exercises.push({
      id: createDemoRecordId("exercise", nextDb.exercises),
      subjectId,
      contentId: contentId || null,
      term: linkedContent ? linkedContent.term : selectedTerm,
      question,
      options,
      answer,
      explanation,
      createdAt: new Date().toISOString()
    });
    if (!persistProfessorChange(nextDb, "Exercício criado e disponível na demonstração.")) {
      if (button) button.disabled = false;
    }
  });
}

function newNoticeFlow(db) {
  modal("Novo aviso", ProfessorUI.noticeForm(db));
  const form = document.getElementById("noticeForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = fieldValue(form, "ntitle");
    const message = fieldValue(form, "ntext");
    const subjectId = fieldValue(form, "nsub");
    if (title.length < 4 || message.length < 10) {
      showFormError(form, "noticeFormError", "O título precisa ter pelo menos 4 caracteres e a mensagem, 10.");
      return;
    }
    if (!db.subjects.some((subject) => subject.id === subjectId)) {
      showFormError(form, "noticeFormError", "Selecione uma disciplina válida.");
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    const now = new Date();
    const nextDb = Store.clone(db);
    nextDb.announcements.unshift({
      id: createDemoRecordId("notice", nextDb.announcements),
      title,
      text: message,
      subjectId,
      date: now.toLocaleDateString("pt-BR"),
      createdAt: now.toISOString()
    });
    if (!persistProfessorChange(nextDb, "Aviso publicado para a demonstração.")) {
      if (button) button.disabled = false;
    }
  });
}
