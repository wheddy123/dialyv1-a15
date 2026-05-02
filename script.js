const storyCards = [...document.querySelectorAll(".story-card")];
const previewTag = document.getElementById("previewTag");
const previewTitle = document.getElementById("previewTitle");
const previewDescription = document.getElementById("previewDescription");
const previewFigure = document.getElementById("previewFigure");
const previewPoints = document.getElementById("previewPoints");
const detailModal = document.getElementById("detailModal");
const modalTitle = document.getElementById("modalTitle");
const modalCopy = document.getElementById("modalCopy");
const miniToast = document.getElementById("miniToast");
const miniToastTitle = document.getElementById("miniToastTitle");
const miniToastCopy = document.getElementById("miniToastCopy");
let toastTimeoutId;

const updatePreview = (card) => {
  const points = (card.dataset.points || "")
    .split("|")
    .filter(Boolean)
    .map((item) => `<li>${item}</li>`)
    .join("");

  previewTag.textContent = `${card.dataset.index} / ${card.dataset.label}`;
  previewTitle.textContent = card.dataset.title;
  previewDescription.textContent = card.dataset.description;
  previewFigure.innerHTML = `<span>${card.dataset.figure}</span>`;
  previewPoints.innerHTML = points;
};

const setActiveCard = (card) => {
  storyCards.forEach((item) => item.classList.toggle("is-active", item === card));
  updatePreview(card);
};

const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

    if (visible[0]) {
      setActiveCard(visible[0].target);
    }
  },
  {
    root: null,
    rootMargin: "-18% 0px -18% 0px",
    threshold: [0.25, 0.4, 0.55, 0.75]
  }
);

storyCards.forEach((card) => {
  observer.observe(card);

  card.addEventListener("click", (event) => {
    const skipTargets = [".mini-tile", ".impact-row", ".detail-button"];
    if (skipTargets.some((selector) => event.target.closest(selector))) {
      return;
    }

    openDetail(card);
  });
});

document.querySelectorAll("[data-scroll-target]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.querySelector(button.dataset.scrollTarget);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.querySelectorAll(".detail-button").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const card = event.currentTarget.closest(".story-card");
    if (card) {
      openDetail(card);
    }
  });
});

document.querySelectorAll(".mini-tile, .impact-row").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    showMiniToast(button.dataset.miniTitle, button.dataset.miniCopy);
  });
});

const openDetail = (card) => {
  modalTitle.textContent = card.dataset.detailTitle || card.dataset.title;
  modalCopy.textContent = card.dataset.detailCopy || card.dataset.description;
  detailModal.hidden = false;
  document.body.classList.add("modal-open");
};

const closeDetail = () => {
  detailModal.hidden = true;
  document.body.classList.remove("modal-open");
};

document.querySelectorAll("[data-close-modal]").forEach((element) => {
  element.addEventListener("click", closeDetail);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!detailModal.hidden) {
      closeDetail();
    }

    if (!miniToast.hidden) {
      hideMiniToast();
    }
  }
});

const showMiniToast = (title, copy) => {
  miniToastTitle.textContent = title;
  miniToastCopy.textContent = copy;
  miniToast.hidden = false;
  clearTimeout(toastTimeoutId);
  toastTimeoutId = window.setTimeout(hideMiniToast, 3600);
};

const hideMiniToast = () => {
  miniToast.hidden = true;
};

window.addEventListener(
  "pointermove",
  (event) => {
    document.documentElement.style.setProperty("--glow-x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--glow-y", `${event.clientY}px`);
  },
  { passive: true }
);

if (storyCards[0]) {
  updatePreview(storyCards[0]);
}
