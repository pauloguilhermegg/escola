function esc(s = "") {
  return s.replace(
    /[&<>'"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]
  );
}
function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2400);
}
function subj(db, id) {
  return db.subjects.find((s) => s.id === id) || { name: "Outra disciplina", teacher: "-" };
}
function logout() {
  Store.logout();
  location.href = "../index.html";
}
function modal(title, body, id = "modal") {
  const x = document.createElement("div");
  x.className = "modal-backdrop show";
  x.id = id;
  x.innerHTML = `<div class="modal"><div class="panel-head"><h2>${title}</h2><button class="icon-btn" onclick="document.getElementById('${id}').remove()">✕</button></div><div style="flex:1;overflow-y:auto;overflow-x:hidden">${body}</div></div>`;
  document.body.appendChild(x);
}
