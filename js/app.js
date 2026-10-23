document.addEventListener("DOMContentLoaded", function () {
  const menuButton = document.querySelector("[data-menu]");
  const navigation = document.getElementById("mainNav");
  if (!menuButton || !navigation) return;

  function setMenuOpen(open) {
    navigation.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  }

  menuButton.addEventListener("click", function () {
    setMenuOpen(!navigation.classList.contains("open"));
  });

  navigation.querySelectorAll("a[href^='#']").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenuOpen(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });
});