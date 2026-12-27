const state = {
  data: null,
  category: "All",
  query: ""
};

const els = {
  brandName: document.getElementById("brand-name"),
  footerBrand: document.getElementById("footer-brand"),
  brandTagline: document.getElementById("brand-tagline"),
  youtubeLink: document.getElementById("youtube-link"),
  disclosure: document.getElementById("affiliate-disclosure"),
  tabs: document.getElementById("category-tabs"),
  search: document.getElementById("search-input"),
  grid: document.getElementById("tools-grid"),
  empty: document.getElementById("empty-state"),
  year: document.getElementById("year"),
  modal: document.getElementById("prompts-modal"),
  modalBackdrop: document.getElementById("modal-backdrop"),
  closeModal: document.getElementById("close-modal-btn"),
  promptsList: document.getElementById("prompts-list"),
  toast: document.getElementById("toast")
};

els.year.textContent = new Date().getFullYear();

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add("hidden"), 2200);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}

function renderTabs() {
  els.tabs.innerHTML = state.data.categories.map((cat) => {
    const active = cat === state.category ? "active" : "";
    return `<button class="tab-btn ${active}" role="tab" aria-selected="${cat === state.category}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
  }).join("");

  els.tabs.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      renderTabs();
      renderTools();
    });
  });
}

function renderTools() {
  const q = state.query.trim().toLowerCase();
  const filtered = state.data.tools.filter((tool) => {
    const matchCat = state.category === "All" || tool.category === state.category;
    const hay = `${tool.name} ${tool.category} ${tool.summary} ${tool.bestFor}`.toLowerCase();
    const matchQuery = !q || hay.includes(q);
    return matchCat && matchQuery;
  });

  if (!filtered.length) {
    els.grid.innerHTML = "";
    els.empty.classList.remove("hidden");
    return;
  }

  els.empty.classList.add("hidden");
  els.grid.innerHTML = filtered.map((tool) => `
    <article class="tool-card" id="${escapeHtml(tool.id)}">
      <div>
        <div class="card-top">
          <span class="cat-tag">${escapeHtml(tool.category)}</span>
          <span class="badge">${escapeHtml(tool.badge)}</span>
        </div>
        <h3>${escapeHtml(tool.name)}</h3>
        <p class="desc">${escapeHtml(tool.summary)}</p>
        <div class="best-for"><strong>Best for:</strong> ${escapeHtml(tool.bestFor)}</div>
      </div>
      <div class="card-footer">
        <a class="btn btn-primary" href="${escapeHtml(tool.url)}" target="_blank" rel="noopener noreferrer">
          Visit ${escapeHtml(tool.name)} &rarr;
        </a>
      </div>
    </article>
  `).join("");
}

function renderServices() {
  const sGrid = document.getElementById("services-grid");
  const ctaBtn = document.getElementById("service-contact-btn");
  const services = state.data.services || [];
  if (!sGrid || !services.length) return;

  sGrid.innerHTML = services.map((s) => `
    <article class="tool-card">
      <div>
        <div class="card-top">
          <span class="cat-tag">AI Setup Service</span>
          <span class="badge">${escapeHtml(s.tag)}</span>
        </div>
        <h3>${escapeHtml(s.title)}</h3>
        <div class="service-price">${escapeHtml(s.price)}</div>
        <p class="desc">${escapeHtml(s.summary)}</p>
      </div>
    </article>
  `).join("");

  const wa = (state.data.brand.whatsappNumber || "").replace(/\D/g, "");
  const email = (state.data.brand.contactEmail || "").trim();
  if (wa) {
    ctaBtn.href = `https://wa.me/${wa}?text=${encodeURIComponent("Hi! I'd like a free 2-min demo of a StackPilot AI setup.")}`;
    ctaBtn.target = "_blank";
    ctaBtn.rel = "noopener noreferrer";
    ctaBtn.textContent = "Book Free Demo on WhatsApp →";
  } else if (email && !email.includes("YOUR-EMAIL")) {
    ctaBtn.href = `mailto:${email}?subject=${encodeURIComponent("Free 2-Min AI Workflow Demo")}`;
    ctaBtn.textContent = "Request Free Demo via Email →";
  } else {
    ctaBtn.href = "guide.html";
    ctaBtn.textContent = "Open Free Starter Guide →";
  }
}

function renderFaq() {
  const fGrid = document.getElementById("faq-grid");
  const faq = state.data.faq || [];
  if (!fGrid || !faq.length) return;
  fGrid.innerHTML = faq.map((item) => `
    <article class="tool-card">
      <div>
        <h3 style="font-size:1.05rem;color:var(--cyan);margin-bottom:8px;">${escapeHtml(item.q)}</h3>
        <p class="desc" style="margin-bottom:0;">${escapeHtml(item.a)}</p>
      </div>
    </article>
  `).join("");
}

function renderPrompts() {
  els.promptsList.innerHTML = state.data.promptPack.map((item, idx) => `
    <div class="prompt-item">
      <div class="prompt-item-head">
        <h4>${escapeHtml(item.title)}</h4>
        <button class="btn btn-secondary" data-copy-idx="${idx}" style="padding:6px 12px;font-size:0.8rem;">Copy</button>
      </div>
      <p>${escapeHtml(item.prompt)}</p>
    </div>
  `).join("");

  els.promptsList.querySelectorAll("[data-copy-idx]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = state.data.promptPack[Number(btn.dataset.copyIdx)].prompt;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Prompt copied!");
      } catch {
        showToast("Select & copy manually.");
      }
    });
  });
}

function openModal() {
  els.modal.classList.remove("hidden");
}

function closeModal() {
  els.modal.classList.add("hidden");
}

async function init() {
  try {
    const res = await fetch("tools.json");
    if (!res.ok) throw new Error("Failed to load tools.json");
    state.data = await res.json();

    els.brandName.textContent = state.data.brand.name;
    els.footerBrand.textContent = state.data.brand.name;
    els.brandTagline.textContent = state.data.brand.tagline;
    els.disclosure.textContent = state.data.brand.disclosure;

    const yt = (state.data.brand.youtubeUrl || "").trim();
    if (yt && !yt.includes("YOUR-HANDLE")) {
      els.youtubeLink.href = yt;
      els.youtubeLink.target = "_blank";
      els.youtubeLink.rel = "noopener noreferrer";
      els.youtubeLink.textContent = "Watch on YouTube";
    } else {
      els.youtubeLink.href = "guide.html";
      els.youtubeLink.removeAttribute("target");
      els.youtubeLink.textContent = "Get Starter Guide";
    }

    renderTabs();
    renderTools();
    renderServices();
    renderFaq();
    renderPrompts();
  } catch (err) {
    els.grid.innerHTML = `<p class="empty-state">Could not load tool catalog. Serve this folder locally or open via GitHub Pages.</p>`;
    console.error(err);
  }
}

els.search.addEventListener("input", (e) => {
  state.query = e.target.value;
  renderTools();
});

const openPromptsBtn = document.getElementById("open-prompts-btn");
if (openPromptsBtn) openPromptsBtn.addEventListener("click", openModal);

els.closeModal.addEventListener("click", closeModal);
els.modalBackdrop.addEventListener("click", closeModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

init();
