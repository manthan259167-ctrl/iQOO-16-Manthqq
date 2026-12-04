const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".site-nav");

if (menuToggle && navLinks) {
    const setMenuOpen = isOpen => {
        navLinks.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        menuToggle.innerHTML = "<span></span><span></span>";
    };

    menuToggle.addEventListener("click", () => {
        setMenuOpen(!navLinks.classList.contains("open"));
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") setMenuOpen(false);
    });

    document.addEventListener("click", event => {
        if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
    });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));
        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
});

const featureDetails = {
    camera: {
        label: "CAMERA / 01",
        title: "Three 50MP cameras. More to explore.",
        description: "Capture every moment in stunning detail with a 50MP OIS main camera, 50MP ultrawide and 50MP telephoto lens. From breathtaking landscapes to close-up portraits, explore every perspective with exceptional clarity, rich colours and impressive depth."
    },
    display: {
        label: "DISPLAY / 02",
        title: "2K clarity,165Hz motion.",
        description: "Experience incredible clarity with a 2K AMOLED display and a smooth 165Hz refresh rate. Enjoy vibrant colours, deeper contrast and fluid motion across every scroll, swipe and frame. Whether gaming or streaming, every moment feels more immersive."
    },
    performance: {
        label: "PERFORMANCE / 03",
        title: "Dual-chip,Full-throttle performance",
        description: "Built around Snapdragon 8 Elite Gen 6 and the dedicated iQOO Q4 chip, the iQOO 16 is engineered for demanding games and intensive multitasking. Experience responsive controls, powerful processing and smooth performance when every millisecond matters."
    },
    battery: {
        label: "BATTERY / 04",
        title: "Big power, with a market note.",
        description: "A massive 8,400mAh battery is designed to keep you going through long gaming sessions, streaming marathons and busy days. With 100W wired and 40W wireless charging, getting back to full power feels quicker and more convenient."
    }
};

const originosImage = document.querySelector(".originos-visual img");
if (originosImage) {
    const showOriginosFallback = () => {
        originosImage.closest(".originos-visual")?.classList.add("image-unavailable");
        originosImage.hidden = true;
    };
    originosImage.addEventListener("error", showOriginosFallback);
    if (originosImage.complete && originosImage.naturalWidth === 0) showOriginosFallback();
}

const explorerPanel = document.querySelector(".explorer-panel");
const featureKicker = document.querySelector("#feature-kicker");
const featureTitle = document.querySelector("#feature-title");
const featureDescription = document.querySelector("#feature-description");
const featureButtons = document.querySelectorAll("[data-feature]");

// Keep the processor showcase polished when a supplied image file is unavailable.
document.querySelectorAll(".processor-visuals img").forEach(image => {
    const showFallback = () => {
        const figure = image.closest("figure");
        if (!figure) return;
        figure.dataset.fallbackLabel = figure.querySelector("figcaption")?.textContent || "PROCESSOR DETAIL";
        figure.classList.add("image-unavailable");
        image.alt = "";
        image.hidden = true;
    };

    image.addEventListener("error", showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
});

featureButtons.forEach(button => {
    button.addEventListener("click", () => {
        const feature = featureDetails[button.dataset.feature];
        if (!feature) return;

        featureButtons.forEach(item => {
            const selected = item.dataset.feature === button.dataset.feature;
            item.classList.toggle("is-active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });

        explorerPanel?.classList.add("is-changing");
        window.setTimeout(() => {
            if (featureKicker) featureKicker.textContent = feature.label;
            if (featureTitle) featureTitle.textContent = feature.title;
            if (featureDescription) featureDescription.textContent = feature.description;
            explorerPanel?.classList.remove("is-changing");
        }, 140);
    });
});

const brightnessSlider = document.querySelector("#brightness-slider");
const brightnessPreview = document.querySelector("#display-preview");
const brightnessValue = document.querySelector("#brightness-value");
brightnessSlider?.addEventListener("input", () => {
    const value = Number(brightnessSlider.value);
    if (brightnessPreview) {
        brightnessPreview.style.setProperty("--preview-brightness", String(value / 100));
        brightnessPreview.setAttribute("aria-label", `Illustrative display preview at ${value}% brightness`);
    }
    if (brightnessValue) brightnessValue.value = `${value}%`;
});

const refreshGauge = document.querySelector("#refresh-gauge");
const refreshValue = document.querySelector("#refresh-value");

if (refreshGauge && refreshValue) {
    const maxRefresh = 165;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateRefresh = value => {
        const roundedValue = Math.round(value);
        const progress = `${(roundedValue / maxRefresh) * 100}%`;

        refreshValue.textContent = String(roundedValue);
        refreshGauge.style.setProperty("--refresh-progress", progress);
        refreshGauge.setAttribute("aria-valuenow", String(roundedValue));
    };

    const startRefreshAnimation = () => {
        const duration = 2800;
        const startTime = performance.now();

        const animateRefresh = now => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            updateRefresh(easedProgress * maxRefresh);

            if (progress < 1) requestAnimationFrame(animateRefresh);
        };

        updateRefresh(0);
        requestAnimationFrame(animateRefresh);
    };

    if (reduceMotion) {
        updateRefresh(maxRefresh);
    } else if ("IntersectionObserver" in window) {
        updateRefresh(0);
        const refreshObserver = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                refreshObserver.disconnect();
                startRefreshAnimation();
            }
        }, { threshold: 0.25 });
        refreshObserver.observe(refreshGauge);
    } else {
        startRefreshAnimation();
    }
}

const refreshGaugeStyle = document.createElement("style");
refreshGaugeStyle.textContent =
    "#display-gpu .refresh-gauge { transition: background 80ms linear; }";
document.head.append(refreshGaugeStyle);

const gpuModes = document.querySelectorAll("[data-gpu-mode]");
const gpuChip = document.querySelector("#gpu-chip");
const gpuWorkload = document.querySelector("#gpu-workload");
const gpuStatus = document.querySelector("#gpu-status");
const gpuToggle = document.querySelector("#gpu-toggle");
const gpuCoreGrid = document.querySelector("#gpu-core-grid");
gpuCoreGrid?.replaceChildren(...Array.from({ length: 48 }, (_, index) => {
    const core = document.createElement("span");
    core.className = "gpu-core";
    core.style.setProperty("--tile-delay", `${(index % 8) * 90 + Math.floor(index / 8) * 65}ms`);
    return core;
}));

gpuModes.forEach(button => {
    button.addEventListener("click", () => {
        const mode = button.dataset.gpuMode;
        gpuChip?.setAttribute("data-mode", mode);
        gpuModes.forEach(item => {
            const selected = item === button;
            item.classList.toggle("is-active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });
        if (gpuWorkload) gpuWorkload.textContent = button.textContent.trim().toUpperCase();
        if (gpuStatus) gpuStatus.textContent = mode === "compute" ? "COMPUTING" : mode === "raytrace" ? "LIGHTING" : "RENDERING";
    });
});

gpuToggle?.addEventListener("click", () => {
    const isRunning = gpuToggle.getAttribute("aria-pressed") === "true";
    gpuToggle.setAttribute("aria-pressed", String(!isRunning));
    gpuToggle.textContent = isRunning ? "Resume animation" : "Pause animation";
    gpuChip?.classList.toggle("is-paused", isRunning);
});

const galleryCards = Array.from(document.querySelectorAll(".gallery-card"));
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxCaption = document.querySelector(".lightbox-caption");
const lightboxCount = document.querySelector(".lightbox-count");
let currentImageIndex = 0;

function showGalleryImage(index) {
    if (!galleryCards.length || !lightboxImage) return;
    currentImageIndex = (index + galleryCards.length) % galleryCards.length;
    const card = galleryCards[currentImageIndex];
    const image = card.querySelector("img");
    const caption = card.querySelector("figcaption");
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    if (lightboxCaption) lightboxCaption.textContent = caption?.textContent ?? image.alt;
    if (lightboxCount) lightboxCount.textContent = `${currentImageIndex + 1} / ${galleryCards.length}`;
}

galleryCards.forEach((card, index) => {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View image ${index + 1}: ${card.querySelector("figcaption")?.textContent ?? "Gallery image"}`);
    const open = () => {
        showGalleryImage(index);
        lightbox?.showModal();
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
        }
    });
});

document.querySelector(".lightbox-close")?.addEventListener("click", () => lightbox?.close());
document.querySelector(".lightbox-prev")?.addEventListener("click", () => showGalleryImage(currentImageIndex - 1));
document.querySelector(".lightbox-next")?.addEventListener("click", () => showGalleryImage(currentImageIndex + 1));
lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.close();
});
lightbox?.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") showGalleryImage(currentImageIndex - 1);
    if (event.key === "ArrowRight") showGalleryImage(currentImageIndex + 1);
});

document.querySelector(".copy-specs")?.addEventListener("click", async event => {
    const button = event.currentTarget;
    const specs = Array.from(document.querySelectorAll(".spec-grid article"))
        .map(card => `${card.querySelector("h3")?.textContent.trim()}: ${card.querySelector("p")?.textContent.trim()}`)
        .join("\n");
    try {
        await navigator.clipboard.writeText(specs);
        button.classList.add("is-copied");
        button.innerHTML = 'Details copied <span aria-hidden="true">✓</span>';
        window.setTimeout(() => {
            button.classList.remove("is-copied");
            button.innerHTML = 'Copy details <span aria-hidden="true">↗</span>';
        }, 1800);
    } catch {
        button.textContent = "Copy unavailable in this browser";
    }
});

const specFilters = document.querySelectorAll(".spec-filter");
const specRows = Array.from(document.querySelectorAll(".spec-grid article"));
const specResults = document.querySelector(".spec-results");
specFilters.forEach(filter => {
    filter.addEventListener("click", () => {
        const category = filter.dataset.specFilter;
        let visibleCount = 0;
        specFilters.forEach(button => {
            const selected = button === filter;
            button.classList.toggle("is-active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        specRows.forEach(row => {
            const visible = category === "all" || row.dataset.category === category;
            row.hidden = !visible;
            if (visible) visibleCount += 1;
        });
        if (specResults) {
            specResults.textContent = category === "all"
                ? `Showing all ${visibleCount} specifications`
                : `Showing ${visibleCount} ${filter.textContent.trim().toLowerCase()} specifications`;
        }
    });
});

const progressBar = document.querySelector(".reading-line span");
const backToTop = document.querySelector(".back-to-top");
function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
    backToTop?.classList.toggle("is-visible", window.scrollY > 500);
}
window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();
backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

const revealItems = document.querySelectorAll(".gallery-card, .spec-card, .display-info > div, .camera-content, .showcase-card, .spec-list-heading, .table-container > div");
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach(item => {
        item.classList.add("reveal");
        revealObserver.observe(item);
    });
}
