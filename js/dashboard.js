function esc(value = "") {
  const text = String(value == null ? "" : value);
  return text.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  })[character]);
}

function toast(message) {
  const target = document.getElementById("toast");
  if (!target) return;
  target.textContent = String(message == null ? "" : message);
  target.classList.add("show");
  window.clearTimeout(target._hideTimer);
  target._hideTimer = window.setTimeout(() => target.classList.remove("show"), 2800);
}

function subj(db, id) {
  const subjects = db && Array.isArray(db.subjects) ? db.subjects : [];
  return subjects.find((subject) => subject.id === id) || { name: "Outra disciplina", teacher: "-" };
}


const APPROVED_RESOURCE_HOSTS = new Set([
  "pt.khanacademy.org",
  "www.obmep.org.br",
  "obmep.org.br",
  "educa.ibge.gov.br"
]);

function trustedResourceUrl(value) {
  if (typeof value !== "string" || !value.trim() || value.trim() === "#") return null;
  try {
    const parsed = new URL(value, window.location.href);
    if (parsed.protocol !== "https:" || !APPROVED_RESOURCE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed.href;
  } catch (error) {
    return null;
  }
}

function materialCard(material, database, relatedTitle) {
  const type = String(material && material.type || "Material");
  const lowerType = type.toLocaleLowerCase("pt-BR");
  const iconClass = lowerType.includes("pdf") ? "pdf"
    : lowerType.includes("resumo") || lowerType.includes("referência") ? "resumo"
    : lowerType.includes("apresentação") || lowerType.includes("slide") ? "slide"
    : lowerType.includes("vídeo") ? "video" : "texto";
  const iconLabel = esc(type.slice(0, 1).toLocaleUpperCase("pt-BR") || "M");
  const title = esc(material && material.title || "Material sem título");
  const relation = relatedTitle ? " • " + esc(relatedTitle) : "";
  const href = trustedResourceUrl(material && material.url);
  const detail = esc(type) + relation;

  if (href) {
    return '<a class="material-link" href="' + esc(href) +
      '" target="_blank" rel="noopener noreferrer" aria-label="Abrir fonte externa: ' + title + '">' +
      '<div class="ml-ic ' + iconClass + '" aria-hidden="true">' + iconLabel + '</div>' +
      '<div class="ml-txt"><strong>' + title + '</strong><small>' + detail +
      ' • Fonte externa revisada</small></div>' +
      '<span class="go" aria-hidden="true">↗</span></a>';
  }

  return '<div class="material-link" aria-label="' + title + ', material demonstrativo ainda sem arquivo anexado">' +
    '<div class="ml-ic ' + iconClass + '" aria-hidden="true">' + iconLabel + '</div>' +
    '<div class="ml-txt"><strong>' + title + '</strong><small>' + detail +
    ' • Material demonstrativo: arquivo ou link ainda não anexado</small></div>' +
    '<span class="chip">Sem anexo</span></div>';
}

function logout() {
  Store.logout();
  window.location.replace("../index.html");
}

let modalSequence = 0;

function modal(title, body, requestedId) {
  const overlay = document.createElement("div");
  overlay.className = "modal-backdrop show";
  modalSequence += 1;
  overlay.id = requestedId && requestedId !== "modal" ? requestedId : "modal-" + modalSequence;

  const dialog = document.createElement("section");
  dialog.className = "modal";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", overlay.id + "-title");

  const header = document.createElement("div");
  header.className = "panel-head";

  const heading = document.createElement("h2");
  heading.id = overlay.id + "-title";
  heading.textContent = String(title == null ? "" : title);

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "icon-btn";
  closeButton.setAttribute("aria-label", "Fechar janela");
  closeButton.textContent = "×";

  header.appendChild(heading);
  header.appendChild(closeButton);

  const content = document.createElement("div");
  content.className = "modal-content";
  content.style.flex = "1";
  content.style.overflowY = "auto";
  content.style.overflowX = "hidden";
  content.innerHTML = String(body == null ? "" : body);

  dialog.appendChild(header);
  dialog.appendChild(content);
  overlay.appendChild(dialog);

  const previousFocus = document.activeElement;
  const getTopModal = () => {
    const open = document.querySelectorAll(".modal-backdrop");
    return open.length ? open[open.length - 1] : null;
  };

  function close() {
    if (!overlay.isConnected) return;
    document.removeEventListener("keydown", onKeydown);
    overlay.remove();
    if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
  }

  function onKeydown(event) {
    if (getTopModal() !== overlay) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = Array.from(overlay.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) {
      event.preventDefault();
      dialog.setAttribute("tabindex", "-1");
      dialog.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  closeButton.addEventListener("click", close);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay && getTopModal() === overlay) close();
  });
  document.addEventListener("keydown", onKeydown);
  document.body.appendChild(overlay);

  window.requestAnimationFrame(() => {
    if (getTopModal() !== overlay) return;
    const first = overlay.querySelector(
      'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href]'
    );
    (first || dialog).focus();
  });
  return overlay;
}


let mobileNavigationHandlersInstalled = false;

function collapseMobileSidebar(sidebar, trigger) {
  if (!sidebar) return;
  sidebar.classList.remove("mobile-open");
  const button = trigger || (sidebar.closest(".app-shell") &&
    sidebar.closest(".app-shell").querySelector(".mobile-nav-toggle"));
  if (button) {
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Abrir menu de navegação");
  }
}

function toggleMobileSidebar(trigger) {
  if (!trigger) return;
  const shell = trigger.closest(".app-shell") || document;
  const sidebar = shell.querySelector(".sidebar");
  if (!sidebar) return;

  const isOpen = !sidebar.classList.contains("mobile-open");
  sidebar.classList.toggle("mobile-open", isOpen);
  trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
  trigger.setAttribute("aria-label", isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação");

  if (mobileNavigationHandlersInstalled) return;
  mobileNavigationHandlersInstalled = true;

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openSidebar = document.querySelector(".sidebar.mobile-open");
    if (!openSidebar) return;
    const owningShell = openSidebar.closest(".app-shell");
    const owningButton = owningShell && owningShell.querySelector(".mobile-nav-toggle");
    collapseMobileSidebar(openSidebar, owningButton);
    if (owningButton && typeof owningButton.focus === "function") owningButton.focus();
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    const link = target && typeof target.closest === "function"
      ? target.closest(".sidebar a[href]")
      : null;
    if (!link) return;
    const owningSidebar = link.closest(".sidebar");
    const owningShell = owningSidebar && owningSidebar.closest(".app-shell");
    const owningButton = owningShell && owningShell.querySelector(".mobile-nav-toggle");
    collapseMobileSidebar(owningSidebar, owningButton);
  });
}

function closeModal() {
  const overlays = document.querySelectorAll(".modal-backdrop");
  const overlay = overlays.length ? overlays[overlays.length - 1] : null;
  if (!overlay) return false;

  const closeButton = overlay.querySelector(".panel-head button[aria-label='Fechar janela']");
  if (closeButton) {
    closeButton.click();
    return true;
  }

  // Defensive fallback for older modal markup; prefer the close control so
  // listeners and focus restoration are not skipped.
  overlay.remove();
  return true;
}