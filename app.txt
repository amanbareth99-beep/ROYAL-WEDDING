const SUPABASE_URL = "https://yyeghzkmpznsifxgscvv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_YctrISK6028QxRehRP56bw_pvFniK--";
window.rwSupabase = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage, storageKey: "royal-wedding-auth-v1" });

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

// Send account-related actions to the bilingual login/signup page.
document.querySelector(".nav-login")?.addEventListener("click", event => {
  event.preventDefault();
  window.location.href = "auth.html";
});
document.querySelector(".nav-login + .button-small")?.addEventListener("click", event => {
  event.preventDefault();
  window.location.href = "auth.html";
});

const modal = document.getElementById("previewModal");
const modalTitle = document.getElementById("modalTitle");
let selectedTemplate = "";
function openTemplatePreview(template) {
  selectedTemplate = template || "";
  modalTitle.textContent = selectedTemplate;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
document.querySelectorAll(".template-card").forEach(card => {
  const button = card.querySelector(".preview-btn");
  const template = button?.dataset.template || "";
  card.setAttribute("role", "button");
  card.setAttribute("tabindex", "0");
  card.setAttribute("aria-label", `Preview ${template}`);
  card.addEventListener("click", event => {
    if (event.target.closest("button")) {
      openTemplatePreview(template);
      return;
    }
    openTemplatePreview(template);
  });
  card.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target === card) {
      event.preventDefault();
      openTemplatePreview(template);
    }
  });
});
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
modal?.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
document.getElementById("modalContinue")?.addEventListener("click", async () => {
  const query = selectedTemplate ? `?template=${encodeURIComponent(selectedTemplate)}` : "";
  try {
    const { data } = await window.rwSupabase?.auth.getSession();
    if (data?.session) {
      window.location.href = `invitation-creator.html${query}`;
      return;
    }
  } catch (error) {
    console.warn("Could not check existing session; opening login.", error);
  }
  window.location.href = `auth.html${query}`;
});
document.getElementById("year").textContent = new Date().getFullYear();
