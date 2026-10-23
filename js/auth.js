/* Demonstration authentication only. Role checks in a static app are not security controls. */
const Auth = {
  login(email, password) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const suppliedPassword = String(password || "");
    if (!normalizedEmail || !suppliedPassword) return null;

    const db = Store.get();
    const user = db.users.find((item) =>
      String(item.email || "").trim().toLowerCase() === normalizedEmail &&
      String(item.password || "") === suppliedPassword
    );
    if (!user) return null;
    if (!Store.setSession(user)) {
      return { error: "O navegador bloqueou o armazenamento; não é possível manter a sessão nesta demonstração." };
    }
    return this.current();
  },

  signup(data) {
    const input = data && typeof data === "object" ? data : {};
    const name = String(input.name || "").trim().replace(/\s+/g, " ");
    const email = String(input.email || "").trim().toLowerCase();
    const password = String(input.password || "");

    if (name.length < 2 || name.length > 60) {
      return { error: "Informe um nome entre 2 e 60 caracteres." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return { error: "Informe um e-mail de demonstração válido." };
    }
    if (!email.endsWith("@example.test")) {
      return { error: "Para proteger sua privacidade, use um e-mail fictício terminado em @example.test. Não cadastre um e-mail real neste protótipo." };
    }
    if (password.length < 6 || password.length > 128) {
      return { error: "A senha deve ter entre 6 e 128 caracteres." };
    }

    const db = Store.get();
    const alreadyExists = db.users.some((item) =>
      String(item.email || "").trim().toLowerCase() === email
    );
    if (alreadyExists) return { error: "Este e-mail já está em uso no protótipo." };

    const user = {
      id: this.createId(),
      name: name,
      email: email,
      password: password,
      role: "aluno",
      onboardingCompleted: true
    };
    const nextDb = Store.clone(db);
    nextDb.users.push(user);
    if (!Store.set(nextDb)) {
      return { error: "O navegador não conseguiu salvar a conta. Verifique o armazenamento e tente novamente." };
    }
    if (!Store.setSession(user)) {
      return { error: "A conta demonstrativa foi salva, mas a sessão não pôde ser iniciada. Tente entrar pela tela de login." };
    }
    return this.current();
  },

  createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return "u-" + window.crypto.randomUUID();
    }
    return "u-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  },

  current() {
    const session = Store.session();
    if (!session) return null;

    const db = Store.get();
    const user = db.users.find((item) => item.id === session.id);
    if (!user || user.role !== session.role) {
      Store.logout();
      return null;
    }

    return {
      id: user.id,
      name: String(user.name || session.name || ""),
      email: String(user.email || session.email || ""),
      role: user.role
    };
  },

  requireRole(role) {
    const user = this.current();
    if (!user) {
      window.location.replace("login.html");
      return null;
    }
    if (user.role !== role) {
      this.redirectFor(user.role);
      return null;
    }
    return user;
  },

  redirectFor(role) {
    const routes = {
      aluno: "aluno.html",
      professor: "professor.html",
      admin: "admin.html"
    };
    window.location.replace(routes[role] || "login.html");
  },

  logout() {
    Store.logout();
    window.location.replace("../index.html");
  }
};