document
  .querySelectorAll("[data-year]")
  .forEach((n) => (n.textContent = new Date().getFullYear()));
const toggle = document.querySelector(".menu-toggle");
toggle?.addEventListener("click", () => {
  const open = document.querySelector(".site-nav").classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
