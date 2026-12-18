const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("mainNav");
menuToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
  if (menuToggle) menuToggle.textContent = "☰";
}));

const modal = document.getElementById("previewModal");
const modalTitle = document.getElementById("modalTitle");
let selectedTemplate = "";
document.querySelectorAll(".preview-btn").forEach(button => {
  button.addEventListener("click", () => {
    selectedTemplate = button.dataset.template || "";
    modalTitle.textContent = selectedTemplate;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  });
});
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
modal?.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
document.getElementById("modalContinue")?.addEventListener("click", () => {
  alert(`Selected: ${selectedTemplate}\nThe account, payment and invitation creator will be connected in the next development phase.`);
  closeModal();
});
document.getElementById("year").textContent = new Date().getFullYear();
