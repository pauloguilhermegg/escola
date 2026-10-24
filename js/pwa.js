(function () {
  "use strict";

  let deferredInstallPrompt = null;
  let statusBar = null;
  let installButton = null;

  function ensureStatusBar() {
    if (statusBar || !document.body) return;
    statusBar = document.createElement("div");
    statusBar.className = "offline-status";
    statusBar.setAttribute("role", "status");
    statusBar.setAttribute("aria-live", "polite");
    statusBar.hidden = true;

    const message = document.createElement("span");
    message.className = "offline-status-message";
    message.textContent = "Você está offline. Algumas páginas salvas continuam disponíveis neste dispositivo.";
    statusBar.appendChild(message);

    installButton = document.createElement("button");
    installButton.type = "button";
    installButton.className = "offline-install-button";
    installButton.textContent = "Instalar aplicativo";
    installButton.hidden = true;
    installButton.addEventListener("click", async function () {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } finally {
        deferredInstallPrompt = null;
        updateStatus();
      }
    });
    statusBar.appendChild(installButton);
    document.body.prepend(statusBar);
  }

  function updateStatus() {
    ensureStatusBar();
    if (!statusBar) return;
    const offline = navigator.onLine === false;
    statusBar.hidden = !offline && !deferredInstallPrompt;
    const message = statusBar.querySelector(".offline-status-message");
    if (message) {
      message.textContent = offline
        ? "Você está offline. As páginas salvas continuam disponíveis; links externos precisam de conexão."
        : "O Ponte do Saber pode ser instalado neste dispositivo.";
    }
    if (installButton) installButton.hidden = !deferredInstallPrompt;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateStatus, { once: true });
  } else {
    updateStatus();
  }

  window.addEventListener("online", updateStatus);
  window.addEventListener("offline", updateStatus);
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateStatus();
  });
  window.addEventListener("appinstalled", function () {
    deferredInstallPrompt = null;
    updateStatus();
  });

  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/service-worker.js", { scope: "/" }).catch(function () {
        // The core site must remain usable if service workers are unavailable.
      });
    }, { once: true });
  }
})();
