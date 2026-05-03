const storyCards = [...document.querySelectorAll(".story-card")];
const previewTag = document.getElementById("previewTag");
const previewTitle = document.getElementById("previewTitle");
const previewDescription = document.getElementById("previewDescription");
const previewFigure = document.getElementById("previewFigure");
const previewPoints = document.getElementById("previewPoints");
const detailModal = document.getElementById("detailModal");
const modalTag = document.getElementById("modalTag");
const modalTitle = document.getElementById("modalTitle");
const modalCopy = document.getElementById("modalCopy");
const miniToast = document.getElementById("miniToast");
const miniToastTitle = document.getElementById("miniToastTitle");
const miniToastCopy = document.getElementById("miniToastCopy");
let toastTimeoutId;

const renderFigure = (figureType, figureLabel, figureImage) => {
  const figures = {
    concept: `
      <div class="figure figure-concept">
        <img class="figure-image" src="${figureImage}" alt="${figureLabel}" />
        <div class="figure-orbit figure-orbit-large"></div>
        <div class="figure-orbit figure-orbit-small"></div>
        <div class="figure-core">${figureLabel}</div>
        <div class="figure-node node-1"></div>
        <div class="figure-node node-2"></div>
        <div class="figure-node node-3"></div>
      </div>
    `,
    factors: `
      <div class="figure figure-factors">
        <img class="figure-image figure-image-bg" src="${figureImage}" alt="${figureLabel}" />
        <div class="figure-column">
          <strong>Tài nguyên</strong>
          <span>đầu vào</span>
        </div>
        <div class="figure-column">
          <strong>Kết nối</strong>
          <span>hạ tầng</span>
        </div>
        <div class="figure-column">
          <strong>Nhân lực</strong>
          <span>kỹ năng</span>
        </div>
      </div>
    `,
    applications: `
      <div class="figure figure-applications">
        <img class="figure-image figure-image-bg" src="${figureImage}" alt="${figureLabel}" />
        <div class="figure-card">Factory</div>
        <div class="figure-card">Farm</div>
        <div class="figure-card">City</div>
        <div class="figure-card">Service</div>
      </div>
    `,
    impact: `
      <div class="figure figure-impact">
        <img class="figure-image figure-image-bg" src="${figureImage}" alt="${figureLabel}" />
        <div class="impact-lane">
          <strong>Thu hẹp khoảng cách địa lý</strong>
          <span>Kết nối, làm việc từ xa, dữ liệu thời gian thực</span>
        </div>
        <div class="impact-lane">
          <strong>Phân hóa phát triển sâu hơn</strong>
          <span>Chênh lệch kỹ năng, hạ tầng số, đổi mới sáng tạo</span>
        </div>
      </div>
    `
  };

  return figures[figureType] || `<span>${figureLabel}</span>`;
};

const updatePreview = (card) => {
  const points = (card.dataset.points || "")
    .split("|")
    .filter(Boolean)
    .map((item) => `<li>${item}</li>`)
    .join("");

  previewTag.textContent = `${card.dataset.index} / ${card.dataset.label}`;
  previewTitle.textContent = card.dataset.title;
  previewDescription.textContent = card.dataset.description;
  previewFigure.innerHTML = renderFigure(
    card.dataset.figureType,
    card.dataset.figure,
    card.dataset.figureImage
  );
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
  modalTag.textContent = `${card.dataset.index} / ${card.dataset.label}`;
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
